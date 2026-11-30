// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {Test} from "forge-std/Test.sol";
import {stdError} from "forge-std/StdError.sol";
import {CrowdFund} from "../src/CrowdFund.sol";
import {MockERC20} from "./mocks/MockERC20.sol";

contract CrowdFundTest is Test {
    event Launch(uint256 id, address indexed creator, uint256 goal, uint32 startAt, uint32 endAt);
    event Cancel(uint256 id);
    event Pledge(uint256 indexed _id, address indexed caller, uint256 amount);
    event Unpledge(uint256 indexed id, address indexed caller, uint256 amount);
    event Claim(uint256 id);
    event Refund(uint256 id, address indexed caller, uint256 amount);

    uint256 internal constant INITIAL_BALANCE = 1_000 ether;
    uint256 internal constant GOAL = 100 ether;

    MockERC20 internal token;
    CrowdFund internal crowdFund;
    address internal creator;
    address internal alice;
    address internal bob;

    function setUp() public {
        vm.warp(1_000_000);

        token = new MockERC20();
        crowdFund = new CrowdFund(address(token));
        creator = makeAddr("creator");
        alice = makeAddr("alice");
        bob = makeAddr("bob");

        vm.label(address(token), "MockERC20");
        vm.label(address(crowdFund), "CrowdFund");
        vm.label(creator, "creator");
        vm.label(alice, "alice");
        vm.label(bob, "bob");

        token.mint(creator, INITIAL_BALANCE);
        token.mint(alice, INITIAL_BALANCE);
        token.mint(bob, INITIAL_BALANCE);

        vm.prank(creator);
        token.approve(address(crowdFund), type(uint256).max);
        vm.prank(alice);
        token.approve(address(crowdFund), type(uint256).max);
        vm.prank(bob);
        token.approve(address(crowdFund), type(uint256).max);
    }

    function _window() internal view returns (uint32 startAt, uint32 endAt) {
        startAt = uint32(vm.getBlockTimestamp() + 1 days);
        endAt = startAt + 7 days;
    }

    function _launch(uint256 goal, uint32 startAt, uint32 endAt) internal returns (uint256 id) {
        vm.prank(creator);
        crowdFund.launch(goal, startAt, endAt);
        id = crowdFund.count();
    }

    function _launchDefault() internal returns (uint256 id, uint32 startAt, uint32 endAt) {
        (startAt, endAt) = _window();
        id = _launch(GOAL, startAt, endAt);
    }

    function _campaign(uint256 id)
        internal
        view
        returns (address c, uint256 goal, uint256 pledged, uint32 startAt, uint32 endAt, bool claimed)
    {
        (c, goal, pledged, startAt, endAt, claimed) = crowdFund.campaigns(id);
    }

    function _fundGoal(uint256 id, uint32 startAt) internal {
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, GOAL);
    }

    // launch

    function test_Launch_Success() public {
        (uint32 startAt, uint32 endAt) = _window();

        vm.expectEmit(address(crowdFund));
        emit Launch(1, creator, GOAL, startAt, endAt);
        vm.prank(creator);
        crowdFund.launch(GOAL, startAt, endAt);

        (address c, uint256 goal, uint256 pledged, uint32 s, uint32 e, bool claimed) = _campaign(1);
        assertEq(c, creator);
        assertEq(goal, GOAL);
        assertEq(pledged, 0);
        assertEq(s, startAt);
        assertEq(e, endAt);
        assertFalse(claimed);
        assertEq(crowdFund.count(), 1);
        assertEq(address(crowdFund.token()), address(token));
    }

    function test_Launch_RevertsStartInPast() public {
        uint32 startAt = uint32(block.timestamp - 1);
        uint32 endAt = startAt + 1 days;

        vm.prank(creator);
        vm.expectRevert("start at < now");
        crowdFund.launch(GOAL, startAt, endAt);
    }

    function test_Launch_RevertsEndBeforeStart() public {
        uint32 startAt = uint32(block.timestamp + 1 days);
        uint32 endAt = startAt - 1;

        vm.prank(creator);
        vm.expectRevert("end at < start at");
        crowdFund.launch(GOAL, startAt, endAt);
    }

    function test_Launch_RevertsZeroDuration() public {
        uint32 startAt = uint32(vm.getBlockTimestamp() + 1 days);

        vm.prank(creator);
        vm.expectRevert("end at <= start at");
        crowdFund.launch(GOAL, startAt, startAt);
    }

    function test_Launch_RevertsDurationOver90Days() public {
        uint32 startAt = uint32(block.timestamp);
        uint32 endAt = uint32(block.timestamp + 90 days + 1);

        vm.prank(creator);
        vm.expectRevert("end at > max duration");
        crowdFund.launch(GOAL, startAt, endAt);
    }

    function test_Launch_IncrementsCountAndSequentialIds() public {
        (uint32 startAt, uint32 endAt) = _window();

        _launch(GOAL, startAt, endAt);
        _launch(GOAL + 1, startAt + 1 days, endAt + 1 days);

        assertEq(crowdFund.count(), 2);
        (address c1, uint256 g1,,,,) = _campaign(1);
        (address c2, uint256 g2,,,,) = _campaign(2);
        assertEq(c1, creator);
        assertEq(c2, creator);
        assertEq(g1, GOAL);
        assertEq(g2, GOAL + 1);
    }

    // cancel

    function test_Cancel_Success() public {
        (uint256 id,,) = _launchDefault();

        vm.expectEmit(address(crowdFund));
        emit Cancel(id);
        vm.prank(creator);
        crowdFund.cancel(id);

        (address c, uint256 goal, uint256 pledged, uint32 s, uint32 e, bool claimed) = _campaign(id);
        assertEq(c, address(0));
        assertEq(goal, 0);
        assertEq(pledged, 0);
        assertEq(s, 0);
        assertEq(e, 0);
        assertFalse(claimed);
        assertEq(crowdFund.count(), 1);
    }

    function test_Cancel_RevertsForNonCreator() public {
        (uint256 id,,) = _launchDefault();

        vm.prank(alice);
        vm.expectRevert("Not Creator");
        crowdFund.cancel(id);
    }

    function test_Cancel_RevertsOnNonExistentId() public {
        vm.prank(creator);
        vm.expectRevert("Campaign does not exist");
        crowdFund.cancel(999);
    }

    function test_Cancel_RevertsAfterStart() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);

        vm.prank(creator);
        vm.expectRevert("Already started");
        crowdFund.cancel(id);
    }

    function test_Cancel_OneSecondBeforeStartSucceeds() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(uint256(startAt) - 1);

        vm.prank(creator);
        crowdFund.cancel(id);

        (address c,,,,,) = _campaign(id);
        assertEq(c, address(0));
    }

    // pledge

    function test_Pledge_Success() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);

        uint256 amount = 25 ether;
        uint256 before = token.balanceOf(alice);

        vm.prank(alice);
        crowdFund.pledge(id, amount);

        (,, uint256 pledged,,,) = _campaign(id);
        assertEq(pledged, amount);
        assertEq(crowdFund.pledgedAmount(id, alice), amount);
        assertEq(token.balanceOf(alice), before - amount);
        assertEq(token.balanceOf(address(crowdFund)), amount);
    }

    function test_Pledge_EmitsPledgeEvent() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);

        uint256 amount = 1 ether;
        vm.expectEmit(address(crowdFund));
        emit Pledge(id, alice, amount);
        vm.prank(alice);
        crowdFund.pledge(id, amount);
    }

    function test_Pledge_MultiplePledgers() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);

        vm.prank(alice);
        crowdFund.pledge(id, 20 ether);
        vm.prank(bob);
        crowdFund.pledge(id, 30 ether);

        (,, uint256 pledged,,,) = _campaign(id);
        assertEq(pledged, 50 ether);
        assertEq(crowdFund.pledgedAmount(id, alice), 20 ether);
        assertEq(crowdFund.pledgedAmount(id, bob), 30 ether);
        assertEq(token.balanceOf(alice), INITIAL_BALANCE - 20 ether);
        assertEq(token.balanceOf(bob), INITIAL_BALANCE - 30 ether);
        assertEq(token.balanceOf(address(crowdFund)), 50 ether);
    }

    function test_Pledge_RevertsBeforeStart() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(uint256(startAt) - 10);

        vm.prank(alice);
        vm.expectRevert("Not started");
        crowdFund.pledge(id, 1 ether);
    }

    function test_Pledge_RevertsOneSecondBeforeStart() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(uint256(startAt) - 1);

        vm.prank(alice);
        vm.expectRevert("Not started");
        crowdFund.pledge(id, 1 ether);
    }

    function test_Pledge_AtStartSucceeds() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);

        vm.prank(alice);
        crowdFund.pledge(id, 1 ether);

        assertEq(crowdFund.pledgedAmount(id, alice), 1 ether);
    }

    function test_Pledge_OneSecondAfterStartSucceeds() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(uint256(startAt) + 1);

        vm.prank(alice);
        crowdFund.pledge(id, 1 ether);

        assertEq(crowdFund.pledgedAmount(id, alice), 1 ether);
    }

    function test_Pledge_RevertsAtEnd() public {
        (uint256 id,, uint32 endAt) = _launchDefault();
        vm.warp(endAt);

        vm.prank(alice);
        vm.expectRevert("Ended");
        crowdFund.pledge(id, 1 ether);
    }

    function test_Pledge_OneSecondBeforeEndSucceeds() public {
        (uint256 id,, uint32 endAt) = _launchDefault();
        vm.warp(uint256(endAt) - 1);

        vm.prank(alice);
        crowdFund.pledge(id, 1 ether);

        assertEq(crowdFund.pledgedAmount(id, alice), 1 ether);
    }

    function test_Pledge_RevertsAfterEnd() public {
        (uint256 id,, uint32 endAt) = _launchDefault();
        vm.warp(uint256(endAt) + 1);

        vm.prank(alice);
        vm.expectRevert("Ended");
        crowdFund.pledge(id, 1 ether);
    }

    function test_Pledge_RevertsWithoutAllowance() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);
        address outsider = makeAddr("outsider");

        vm.prank(outsider);
        vm.expectRevert("Transfer failed");
        crowdFund.pledge(id, 1 ether);
    }

    function test_Pledge_RevertsWithInsufficientBalance() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);

        vm.prank(alice);
        vm.expectRevert("Transfer failed");
        crowdFund.pledge(id, INITIAL_BALANCE + 1);
    }

    function test_Pledge_RevertsWhenTransferReturnsFalse() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);
        token.setFailTransfers(true);

        vm.prank(alice);
        vm.expectRevert("Transfer failed");
        crowdFund.pledge(id, 1 ether);
    }

    function test_Pledge_RevertsOnNonExistentId() public {
        (, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);

        vm.prank(alice);
        vm.expectRevert("Campaign does not exist");
        crowdFund.pledge(999, 1 ether);
    }

    // unpledge

    function test_Unpledge_Success() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 40 ether);

        uint256 before = token.balanceOf(alice);
        vm.warp(uint256(startAt) + 1);

        vm.expectEmit(address(crowdFund));
        emit Unpledge(id, alice, 15 ether);
        vm.prank(alice);
        crowdFund.unpledge(id, 15 ether);

        (,, uint256 pledged,,,) = _campaign(id);
        assertEq(pledged, 25 ether);
        assertEq(crowdFund.pledgedAmount(id, alice), 25 ether);
        assertEq(token.balanceOf(alice), before + 15 ether);
        assertEq(token.balanceOf(address(crowdFund)), 25 ether);
    }

    function test_Unpledge_AtEndSucceeds() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 10 ether);
        vm.warp(endAt);

        vm.prank(alice);
        crowdFund.unpledge(id, 4 ether);

        assertEq(crowdFund.pledgedAmount(id, alice), 6 ether);
        assertEq(token.balanceOf(alice), INITIAL_BALANCE - 6 ether);
    }

    function test_Unpledge_RevertsAfterEnd() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 10 ether);
        vm.warp(uint256(endAt) + 1);

        vm.prank(alice);
        vm.expectRevert("ended");
        crowdFund.unpledge(id, 1 ether);
    }

    function test_Unpledge_RevertsMoreThanPledged() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 10 ether);
        vm.warp(uint256(startAt) + 1);

        vm.prank(alice);
        vm.expectRevert(stdError.arithmeticError);
        crowdFund.unpledge(id, 11 ether);
    }

    function test_Unpledge_RevertsBeforeStart() public {
        (uint256 id,,) = _launchDefault();

        vm.prank(alice);
        vm.expectRevert("Not started");
        crowdFund.unpledge(id, 1 ether);
    }

    function test_Unpledge_RevertsWhenTransferReturnsFalse() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 10 ether);
        vm.warp(uint256(startAt) + 1);
        token.setFailTransfers(true);

        vm.prank(alice);
        vm.expectRevert("Transfer failed");
        crowdFund.unpledge(id, 4 ether);
    }

    function test_Unpledge_RevertsOnNonExistentId() public {
        vm.prank(alice);
        vm.expectRevert("Campaign does not exist");
        crowdFund.unpledge(999, 1 ether);
    }

    // claim

    function test_Claim_Success() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        _fundGoal(id, startAt);

        uint256 before = token.balanceOf(creator);
        vm.warp(uint256(endAt) + 1);

        vm.expectEmit(address(crowdFund));
        emit Claim(id);
        vm.prank(creator);
        crowdFund.claim(id);

        (,,,,, bool claimed) = _campaign(id);
        assertTrue(claimed);
        assertEq(token.balanceOf(creator), before + GOAL);
        assertEq(token.balanceOf(address(crowdFund)), 0);
    }

    function test_Claim_RevertsForNonCreator() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        _fundGoal(id, startAt);
        vm.warp(uint256(endAt) + 1);

        vm.prank(alice);
        vm.expectRevert("not creator");
        crowdFund.claim(id);
    }

    function test_Claim_RevertsBeforeEnd() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        _fundGoal(id, startAt);
        vm.warp(uint256(startAt) + 1);

        vm.prank(creator);
        vm.expectRevert("not ended");
        crowdFund.claim(id);
    }

    function test_Claim_RevertsAtEnd() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        _fundGoal(id, startAt);
        vm.warp(endAt);

        vm.prank(creator);
        vm.expectRevert("not ended");
        crowdFund.claim(id);
    }

    function test_Claim_RevertsGoalNotReached() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, GOAL - 1);
        vm.warp(uint256(endAt) + 1);

        vm.prank(creator);
        vm.expectRevert("pledged < goal");
        crowdFund.claim(id);
    }

    function test_Claim_RevertsDoubleClaim() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        _fundGoal(id, startAt);
        vm.warp(uint256(endAt) + 1);

        vm.prank(creator);
        crowdFund.claim(id);

        vm.prank(creator);
        vm.expectRevert("claimed");
        crowdFund.claim(id);
    }

    function test_Claim_OneSecondAfterEndSucceeds() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        _fundGoal(id, startAt);
        vm.warp(uint256(endAt) + 1);

        vm.prank(creator);
        crowdFund.claim(id);

        (,,,,, bool claimed) = _campaign(id);
        assertTrue(claimed);
    }

    function test_Claim_RevertsWhenTransferReturnsFalse() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        _fundGoal(id, startAt);
        vm.warp(uint256(endAt) + 1);
        token.setFailTransfers(true);

        vm.prank(creator);
        vm.expectRevert("Transfer failed");
        crowdFund.claim(id);
    }

    function test_Claim_RevertsOnNonExistentId() public {
        vm.prank(creator);
        vm.expectRevert("Campaign does not exist");
        crowdFund.claim(999);
    }

    function test_Claim_NeverExceedsContractBalanceAfterRefunds() public {
        uint256 goal = 150 ether;
        (uint32 startAt, uint32 endAt) = _window();
        uint256 id = _launch(goal, startAt, endAt);

        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 60 ether);
        vm.prank(bob);
        crowdFund.pledge(id, 40 ether);

        vm.warp(uint256(endAt) + 1);
        vm.prank(alice);
        crowdFund.refund(id);
        vm.prank(bob);
        crowdFund.refund(id);

        (,, uint256 afterRefunds,,,) = _campaign(id);
        assertEq(afterRefunds, 0);

        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, goal);

        (,, uint256 afterNewPledge,,,) = _campaign(id);
        assertEq(afterNewPledge, goal);
        assertEq(token.balanceOf(address(crowdFund)), goal);

        uint256 creatorBefore = token.balanceOf(creator);
        vm.warp(uint256(endAt) + 1);

        vm.prank(creator);
        crowdFund.claim(id);

        assertEq(token.balanceOf(creator), creatorBefore + goal);
        assertEq(token.balanceOf(address(crowdFund)), 0);
    }

    // refund

    function test_Refund_Success() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 60 ether);

        uint256 before = token.balanceOf(alice);
        vm.warp(uint256(endAt) + 1);

        vm.expectEmit(address(crowdFund));
        emit Refund(id, alice, 60 ether);
        vm.prank(alice);
        crowdFund.refund(id);

        assertEq(token.balanceOf(alice), before + 60 ether);
        assertEq(crowdFund.pledgedAmount(id, alice), 0);
        assertEq(token.balanceOf(address(crowdFund)), 0);
    }

    function test_Refund_RevertsBeforeEnd() public {
        (uint256 id, uint32 startAt,) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 10 ether);

        vm.prank(alice);
        vm.expectRevert("not ended");
        crowdFund.refund(id);
    }

    function test_Refund_RevertsAtEnd() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 10 ether);
        vm.warp(endAt);

        vm.prank(alice);
        vm.expectRevert("not ended");
        crowdFund.refund(id);
    }

    function test_Refund_RevertsWhenGoalReached() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        _fundGoal(id, startAt);
        vm.warp(uint256(endAt) + 1);

        vm.prank(alice);
        vm.expectRevert("pledged >= goal");
        crowdFund.refund(id);
    }

    function test_Refund_ReducesStoredPledged() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 30 ether);
        vm.prank(bob);
        crowdFund.pledge(id, 20 ether);
        vm.warp(uint256(endAt) + 1);

        vm.prank(alice);
        crowdFund.refund(id);

        (,, uint256 pledged,,,) = _campaign(id);
        assertEq(pledged, 20 ether);
        assertEq(crowdFund.pledgedAmount(id, alice), 0);
        assertEq(crowdFund.pledgedAmount(id, bob), 20 ether);
        assertEq(token.balanceOf(address(crowdFund)), 20 ether);
    }

    function test_Refund_RevertsSecondRefund() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 10 ether);
        vm.warp(uint256(endAt) + 1);

        vm.prank(alice);
        crowdFund.refund(id);

        vm.prank(alice);
        vm.expectRevert("Nothing to refund");
        crowdFund.refund(id);
    }

    function test_Refund_RevertsWhenTransferReturnsFalse() public {
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, 10 ether);
        vm.warp(uint256(endAt) + 1);
        token.setFailTransfers(true);

        vm.prank(alice);
        vm.expectRevert("Transfer failed");
        crowdFund.refund(id);
    }

    function test_Refund_RevertsOnNonExistentId() public {
        vm.prank(alice);
        vm.expectRevert("Campaign does not exist");
        crowdFund.refund(999);
    }

    // fuzz

    function testFuzz_Launch(uint256 goal, uint32 startOffset, uint32 duration) public {
        goal = bound(goal, 1, 1e24);
        uint256 offset = bound(uint256(startOffset), 1, 45 days);
        uint256 length = bound(uint256(duration), 1, 90 days - offset);

        uint32 startAt = uint32(block.timestamp) + uint32(offset);
        uint32 endAt = startAt + uint32(length);
        _launch(goal, startAt, endAt);

        (, uint256 g,, uint32 s, uint32 e,) = _campaign(1);
        assertEq(g, goal);
        assertEq(s, startAt);
        assertEq(e, endAt);
    }

    function testFuzz_Pledge(uint96 amount, uint32 offset) public {
        uint256 value = bound(uint256(amount), 1, INITIAL_BALANCE);
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();
        uint256 ts = uint256(startAt) + bound(uint256(offset), 0, uint256(endAt - startAt) - 1);
        vm.warp(ts);

        vm.prank(alice);
        crowdFund.pledge(id, value);

        assertEq(crowdFund.pledgedAmount(id, alice), value);
        assertEq(token.balanceOf(alice), INITIAL_BALANCE - value);
    }

    function testFuzz_Unpledge(uint96 amount, uint96 unpledgeAmount) public {
        uint256 value = bound(uint256(amount), 1, INITIAL_BALANCE);
        uint256 remove = bound(uint256(unpledgeAmount), 1, value);
        (uint256 id, uint32 startAt,) = _launchDefault();

        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, value);
        vm.warp(uint256(startAt) + 1);

        vm.prank(alice);
        crowdFund.unpledge(id, remove);

        assertEq(crowdFund.pledgedAmount(id, alice), value - remove);
        assertEq(token.balanceOf(alice), INITIAL_BALANCE - value + remove);
    }

    function testFuzz_Refund(uint96 amount) public {
        uint256 value = bound(uint256(amount), 1, GOAL - 1);
        (uint256 id, uint32 startAt, uint32 endAt) = _launchDefault();

        vm.warp(startAt);
        vm.prank(alice);
        crowdFund.pledge(id, value);
        vm.warp(uint256(endAt) + 1);

        vm.prank(alice);
        crowdFund.refund(id);

        assertEq(crowdFund.pledgedAmount(id, alice), 0);
        assertEq(token.balanceOf(alice), INITIAL_BALANCE);
    }

    // end-to-end

    function test_EndToEnd_SuccessfulAndFailedCampaigns() public {
        (uint256 goodId, uint32 goodStart, uint32 goodEnd) = _launchDefault();

        vm.warp(goodStart);
        vm.prank(alice);
        crowdFund.pledge(goodId, 70 ether);
        vm.prank(bob);
        crowdFund.pledge(goodId, 40 ether);
        vm.warp(uint256(goodStart) + 1);
        vm.prank(alice);
        crowdFund.unpledge(goodId, 10 ether);

        uint256 creatorBefore = token.balanceOf(creator);
        vm.warp(uint256(goodEnd) + 1);
        vm.prank(creator);
        crowdFund.claim(goodId);
        assertEq(token.balanceOf(creator), creatorBefore + GOAL);

        uint32 badStart = uint32(vm.getBlockTimestamp() + 1 days);
        uint32 badEnd = badStart + 3 days;
        uint256 badId = _launch(200 ether, badStart, badEnd);

        vm.warp(badStart);
        vm.startPrank(alice);
        crowdFund.pledge(badId, 50 ether);
        vm.stopPrank();
        vm.startPrank(bob);
        crowdFund.pledge(badId, 30 ether);
        vm.stopPrank();

        vm.warp(uint256(badEnd) + 1);
        vm.prank(alice);
        crowdFund.refund(badId);
        vm.prank(bob);
        crowdFund.refund(badId);

        assertEq(crowdFund.pledgedAmount(badId, alice), 0);
        assertEq(crowdFund.pledgedAmount(badId, bob), 0);
        assertEq(token.balanceOf(alice), INITIAL_BALANCE - 60 ether);
        assertEq(token.balanceOf(bob), INITIAL_BALANCE - 40 ether);
        assertEq(token.balanceOf(address(crowdFund)), 0);
        assertEq(crowdFund.count(), 2);
    }
}
