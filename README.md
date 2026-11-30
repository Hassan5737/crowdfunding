# CrowdFund

A full-stack, goal-based crowdfunding dApp: a Solidity contract with a Foundry test suite and a typed React frontend, live on Ethereum Sepolia.

**Live demo:** [crowdfund-dapp-beta.vercel.app](https://crowdfund-dapp-beta.vercel.app) · **Contract:** [Etherscan](https://sepolia.etherscan.io/address/0x6a1912c6c82D0a004828422B1CAB0453B5a82799#code) · **Source:** [github.com/Hassan5737/crowdfunding](https://github.com/Hassan5737/crowdfunding)

[![Live demo](https://img.shields.io/badge/live_demo-crowdfund--dapp--beta.vercel.app-33E6C4?logo=vercel&logoColor=white)](https://crowdfund-dapp-beta.vercel.app)
[![Solidity](https://img.shields.io/badge/Solidity-%5E0.8.31-363636?logo=solidity)](https://soliditylang.org/)
[![Foundry](https://img.shields.io/badge/Built%20with-Foundry-000000?logo=foundry)](https://getfoundry.sh/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![wagmi + viem](https://img.shields.io/badge/wagmi_%2B_viem-2-1C1B1F)](https://wagmi.sh/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Network](https://img.shields.io/badge/network-Sepolia-627EEA?logo=ethereum)](https://sepolia.etherscan.io/address/0x6a1912c6c82D0a004828422B1CAB0453B5a82799)
[![Tests](https://img.shields.io/badge/tests-55%20passing-brightgreen)](https://github.com/Hassan5737/crowdfunding/tree/main/test)
[![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/Hassan5737/crowdfunding)

| | |
|---|---|
| Live demo | [crowdfund-dapp-beta.vercel.app](https://crowdfund-dapp-beta.vercel.app) |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, wagmi, viem, TanStack Query |
| Network | Ethereum Sepolia (chain id 11155111) |
| CrowdFund contract | [`0x6a1912c6c82D0a004828422B1CAB0453B5a82799`](https://sepolia.etherscan.io/address/0x6a1912c6c82D0a004828422B1CAB0453B5a82799#code) · [Blockscout](https://eth-sepolia.blockscout.com/address/0x6a1912c6c82D0a004828422B1CAB0453B5a82799?tab=contract) · [Sourcify](https://repo.sourcify.dev/contracts/full_match/11155111/0x6a1912c6c82D0a004828422B1CAB0453B5a82799/) |
| Funding token | Hassan (HSN) ERC-20 — [`0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB`](https://sepolia.etherscan.io/address/0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB#code) · [Blockscout](https://eth-sepolia.blockscout.com/address/0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB?tab=contract) · [Sourcify](https://repo.sourcify.dev/contracts/full_match/11155111/0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB/) |
| Verification | CrowdFund: [Etherscan (Exact Match)](https://sepolia.etherscan.io/address/0x6a1912c6c82D0a004828422B1CAB0453B5a82799#code), [Blockscout (verified)](https://eth-sepolia.blockscout.com/address/0x6a1912c6c82D0a004828422B1CAB0453B5a82799?tab=contract), [Sourcify (Exact Match)](https://repo.sourcify.dev/contracts/full_match/11155111/0x6a1912c6c82D0a004828422B1CAB0453B5a82799/) · HSN: [Etherscan (Exact Match)](https://sepolia.etherscan.io/address/0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB#code), [Blockscout (verified)](https://eth-sepolia.blockscout.com/address/0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB?tab=contract), [Sourcify (Exact Match)](https://repo.sourcify.dev/contracts/full_match/11155111/0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB/) |
| Tests | 55 tests passing (51 unit / boundary / end-to-end + 4 fuzz functions, 256 runs each) |
| Coverage | 100% lines, statements, branches and functions on `src/CrowdFund.sol` |

## Contents

- [Overview](#overview)
- [What I built](#what-i-built)
- [Live demo](#live-demo)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Architecture](#architecture)
- [Contract reference](#contract-reference)
- [Design and security decisions](#design-and-security-decisions)
- [Testing](#testing)
- [Known limitations and trade-offs](#known-limitations-and-trade-offs)
- [Deployed contracts](#deployed-contracts)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Configuration and deployment](#configuration-and-deployment)
- [Frontend](#frontend)
- [Skills demonstrated](#skills-demonstrated)
- [Roadmap](#roadmap)
- [Author and license](#author-and-license)

## Overview

CrowdFund lets a creator open a funding campaign with a goal, a start time and an end time. Contributors pledge an ERC-20 token while the campaign is active and can withdraw part or all of their pledge before it ends. After the deadline, one of two outcomes is possible:

- **Goal reached:** the creator claims the full pledged total once.
- **Goal not reached:** each contributor refunds their own pledge. Refunding reduces the stored campaign total, so the creator can never claim more than the contract holds.

The funding token is the Hassan (HSN) ERC-20 from the separate [erc20-token-project](https://github.com/Hassan5737/erc20-token-project) repository. The token address is supplied to the CrowdFund constructor and stored as an immutable, so each CrowdFund deployment is bound to one token.

The repository contains the contract, its Foundry test suite, the deployment/verification Makefile and the React frontend that reads and writes the deployed contract. It is a testnet portfolio project, not an audited production system.

## What I built

- **Smart contract** — `src/CrowdFund.sol`: a compact ERC-20 crowdfunding contract with launch, cancel, pledge, unpledge, claim and refund, six events, a 90-day duration cap and checks-effects-interactions ordering on every token transfer.
- **Test suite** — 55 Foundry tests covering success paths, every revert string, time boundaries, fuzz invariants and a full successful-plus-failed campaign scenario, with 100% line, statement, branch and function coverage on the contract.
- **Deployment and verification** — deployed to Ethereum Sepolia and verified on Etherscan, Blockscout and Sourcify; the frontend reads that deployment directly.
- **Frontend** — a typed React single-page app with read-only browsing without a wallet, simulate-first writes, exact contract error messages, URL-driven filters, a live activity feed and a responsive design system. Deployed on Vercel.

## Live demo

**[https://crowdfund-dapp-beta.vercel.app](https://crowdfund-dapp-beta.vercel.app)**

The app runs on Ethereum Sepolia against the deployed CrowdFund contract. It is a testnet deployment with no real funds.

- **Without a wallet:** browse the campaign ledger, campaign details and activity feed, and read live protocol stats through a public Sepolia RPC.
- **With a wallet:** create a campaign, approve HSN, pledge, withdraw a pledge, cancel before the start, claim after a successful deadline and refund after a missed one.

### How to try it

1. Open the demo. The ledger, campaign details and activity feed work without a wallet.
2. To act, connect an injected wallet such as MetaMask and switch to Sepolia. The app detects the wrong network and offers a one-click switch.
3. You need Sepolia ETH for gas. Transactions run on the testnet; no real funds move.
4. Pledging requires HSN. The token is minted only by its owner, so a visitor without HSN can browse but cannot pledge.
5. Create a campaign, then use the campaign page to approve the exact HSN amount and pledge. Unpledge before the deadline, cancel before the start, and claim or refund after the deadline according to the goal.

## Screenshots

Captured from the read-only app on Sepolia. The current deployment has no campaigns yet, so the ledger, create preview and activity views show their empty or pre-launch states.

| Landing | Campaign ledger |
|---|---|
| ![Landing page with hero, lifecycle and live stats](assets/screenshots/01-landing.png) | ![Campaign ledger with status filters and an empty state](assets/screenshots/02-campaigns.png) |
| **Create campaign** | **Activity feed** |
| ![Create campaign form with goal and time window fields](assets/screenshots/03-create-campaign.png) | ![Activity feed with type filters and an empty state](assets/screenshots/04-activity.png) |

## How it works

### Lifecycle sequence

```mermaid
sequenceDiagram
    participant Owner
    participant Token as Hassan (HSN) ERC-20
    participant Contributor
    participant CrowdFund
    participant Creator

    Owner->>Token: deploy ERC-20
    Owner->>Token: mint tokens to Contributor
    Owner->>CrowdFund: deploy with token address
    Contributor->>Token: approve CrowdFund to spend tokens
    Creator->>CrowdFund: launch(goal, startAt, endAt)
    CrowdFund-->>Creator: Launch(id, creator, goal, startAt, endAt)

    Note over CrowdFund: startAt reached
    Contributor->>CrowdFund: pledge(id, amount)
    CrowdFund->>Token: transferFrom(contributor, contract, amount)
    CrowdFund-->>Contributor: Pledge(id, contributor, amount)

    alt Goal reached after endAt
        Creator->>CrowdFund: claim(id)
        CrowdFund->>Token: transfer(creator, pledged)
        CrowdFund-->>Creator: Claim(id)
    else Goal not reached after endAt
        Contributor->>CrowdFund: refund(id)
        CrowdFund->>Token: transfer(contributor, pledge)
        CrowdFund-->>Contributor: Refund(id, contributor, amount)
    end
```

### Campaign state diagram

```mermaid
stateDiagram-v2
    [*] --> NotStarted: launch(id, goal, startAt, endAt)
    NotStarted --> Cancelled: creator cancels before startAt
    NotStarted --> Active: startAt reached
    Active --> EndedSuccessful: endAt passed, goal met
    Active --> EndedFailed: endAt passed, goal missed
    EndedSuccessful --> Claimed: creator claims
    EndedFailed --> PartiallyRefunded: contributor refunds
    PartiallyRefunded --> PartiallyRefunded: another contributor refunds
    PartiallyRefunded --> Refunded: final contributor refunds
    Cancelled --> [*]
    Claimed --> [*]
    Refunded --> [*]
```

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser: React 19 + TypeScript"]
        UI["Pages and components<br/>Tailwind CSS, Framer Motion"]
        Data["wagmi + viem<br/>TanStack Query"]
        UI <--> Data
    end

    Wallet["Injected wallet<br/>MetaMask on Sepolia"]
    RPC["Public Sepolia RPC<br/>ethereum-sepolia-rpc.publicnode.com"]
    CrowdFund["CrowdFund contract<br/>0x6a19…2799"]
    HSN["HSN ERC-20 token<br/>0x95Be…88fB"]

    Data -- "reads: count, campaigns(id),<br/>pledgedAmount, events" --> RPC
    RPC --> CrowdFund
    Data -- "simulateContract, then write" --> Wallet
    Wallet -- "signed transaction" --> RPC
    CrowdFund -- "transferFrom / transfer" --> HSN
    CrowdFund -. "revert reasons and events" .-> RPC
    RPC -. "revert reasons and logs" .-> Data
```

Reads go straight from the browser to the public RPC, so the ledger and history work without a wallet. Every write is first simulated against the contract; the wallet is only asked to sign when the simulation succeeds. Contract revert strings such as `Not started`, `ended` and `Nothing to refund` are mapped to plain UI messages rather than raw traces.

## Contract reference

### Public interface

| Function | Parameters | Access / timing | State changes | Event |
|---|---|---|---|---|
| `launch` | `uint256 _goal`, `uint32 _startAt`, `uint32 _endAt` | Anyone; campaign must have a valid time window | Increments `count`, writes `campaigns[count]` | `Launch(count, msg.sender, _goal, _startAt, _endAt)` |
| `cancel` | `uint256 _id` | Campaign creator; before `startAt` | Deletes `campaigns[_id]` | `Cancel(_id)` |
| `pledge` | `uint256 _id`, `uint256 _amount` | Anyone; `startAt <= now < endAt` | Increases `campaigns[_id].pledged` and `pledgedAmount[_id][msg.sender]` | `Pledge(_id, msg.sender, _amount)` |
| `unpledge` | `uint256 _id`, `uint256 _amount` | Pledger; `startAt <= now <= endAt` | Decreases `campaigns[_id].pledged` and `pledgedAmount[_id][msg.sender]` | `Unpledge(_id, msg.sender, _amount)` |
| `claim` | `uint256 _id` | Campaign creator; `now > endAt`; goal reached; not already claimed | Sets `campaigns[_id].claimed = true` | `Claim(_id)` |
| `refund` | `uint256 _id` | Any contributor with a pledge; `now > endAt`; goal not reached | Subtracts caller's balance from `campaigns[_id].pledged` and zeroes `pledgedAmount[_id][msg.sender]` | `Refund(_id, msg.sender, bal)` |

### Exact require conditions

| Function | Condition | Revert string |
|---|---|---|
| `launch` | `_startAt >= block.timestamp` | `start at < now` |
| `launch` | `_endAt >= _startAt` | `end at < start at` |
| `launch` | `_endAt > _startAt` | `end at <= start at` |
| `launch` | `_endAt <= block.timestamp + 90 days` | `end at > max duration` |
| `cancel` | `campaign.creator != address(0)` | `Campaign does not exist` |
| `cancel` | `campaign.creator == msg.sender` | `Not Creator` |
| `cancel` | `block.timestamp < campaign.startAt` | `Already started` |
| `pledge` | `campaign.creator != address(0)` | `Campaign does not exist` |
| `pledge` | `block.timestamp >= campaign.startAt` | `Not started` |
| `pledge` | `block.timestamp < campaign.endAt` | `Ended` |
| `pledge` | `token.transferFrom(...)` returned `true` | `Transfer failed` |
| `unpledge` | `campaign.creator != address(0)` | `Campaign does not exist` |
| `unpledge` | `block.timestamp >= campaign.startAt` | `Not started` |
| `unpledge` | `block.timestamp <= campaign.endAt` | `ended` |
| `unpledge` | `token.transfer(...)` returned `true` | `Transfer failed` |
| `claim` | `campaign.creator != address(0)` | `Campaign does not exist` |
| `claim` | `campaign.creator == msg.sender` | `not creator` |
| `claim` | `block.timestamp > campaign.endAt` | `not ended` |
| `claim` | `campaign.pledged >= campaign.goal` | `pledged < goal` |
| `claim` | `!campaign.claimed` | `claimed` |
| `claim` | `token.transfer(...)` returned `true` | `Transfer failed` |
| `refund` | `campaign.creator != address(0)` | `Campaign does not exist` |
| `refund` | `block.timestamp > campaign.endAt` | `not ended` |
| `refund` | `campaign.pledged < campaign.goal` | `pledged >= goal` |
| `refund` | `bal > 0` | `Nothing to refund` |
| `refund` | `token.transfer(...)` returned `true` | `Transfer failed` |

Underflow on `unpledge` above the caller's pledged amount produces the standard Solidity arithmetic panic (`Panic(0x11)`) rather than a custom string.

### Struct and getters

| Name | Type | Notes |
|---|---|---|
| `Campaign` | struct | `address creator`, `uint256 goal`, `uint256 pledged`, `uint32 startAt`, `uint32 endAt`, `bool claimed` |
| `token` | `IERC20 public immutable` | Token fixed at construction. |
| `count` | `uint256 public` | Number of campaigns launched; IDs start at `1` and are not reused. |
| `campaigns` | `mapping(uint256 => Campaign) public` | Returns the six struct fields for an ID. |
| `pledgedAmount` | `mapping(uint256 => mapping(address => uint256)) public` | Per-campaign, per-contributor pledge balance. |

### Events

```solidity
event Launch(uint256 id, address indexed creator, uint256 goal, uint32 startAt, uint32 endAt);
event Cancel(uint256 id);
event Pledge(uint256 indexed _id, address indexed caller, uint256 amount);
event Unpledge(uint256 indexed id, address indexed caller, uint256 amount);
event Claim(uint256 id);
event Refund(uint256 id, address indexed caller, uint256 amount);
```

## Design and security decisions

- **Checks-effects-interactions:** `unpledge`, `claim` and `refund` apply all storage changes and emit the event before calling the token.
- **Checked ERC-20 returns:** all four token calls use `require(..., "Transfer failed")`; a token returning `false` reverts the whole transaction.
- **Non-existent campaigns:** `cancel`, `pledge`, `unpledge`, `claim` and `refund` reject a zero creator address with `Campaign does not exist` instead of failing later with a misleading timing error.
- **Zero-duration campaigns:** `launch` requires `endAt > startAt`, so a campaign that can never be pledged to cannot be created.
- **Refund accounting:** `refund` reduces the stored `campaign.pledged` total and zeroes the caller's `pledgedAmount` before transferring. A second refund has nothing to return and reverts with `Nothing to refund`.
- **Claim cannot overdraw:** after refunds, the stored total is reduced, so `claim` can only transfer tokens the contract actually holds. This is covered by a dedicated test that refunds a failed campaign, pledges again, and claims the exact new total.
- **Bounded duration:** campaigns may run for at most 90 days from launch.
- **Immutable token:** the funding token is set in the constructor and cannot be changed after deployment.

## Testing

| Category | Test functions | What is covered |
|---|---:|---|
| Launch | 6 | Success, event, past start, end before start, zero duration, 90-day limit, sequential IDs |
| Cancel | 5 | Success, non-creator, non-existent ID, after start, one second before start |
| Pledge | 14 | Success, event, multiple pledgers, before/start/end boundaries, allowance, balance, zero return, non-existent ID |
| Unpledge | 7 | Success, event, at end, after end, over-amount, before start, zero return, non-existent ID |
| Claim | 10 | Success, event, non-creator, before/at/after end, goal not reached, double claim, zero return, non-existent ID, refund-then-claim balance check |
| Refund | 8 | Success, event, before/at end, goal reached, stored total reduction, second refund, zero return, non-existent ID |
| Fuzz | 4 | `launch`, `pledge`, `unpledge`, `refund`; 256 runs each |
| End-to-end | 1 | One successful campaign with a pledge/unpledge/claim and one failed campaign with two refunds |

The counts above are derived from the 55 test functions in `test/CrowdFund.t.sol`; each fuzz function contributes 256 executed cases. Re-run on the committed tree for this release: **55 passed, 0 failed, 0 skipped**.

```text
forge build
forge test
forge test -vvv
forge coverage
forge fmt --check src test
```

`forge build` and `forge fmt --check src test` both exit 0. Observed coverage from `forge coverage`:

| File | Lines | Statements | Branches | Funcs |
|---|---:|---:|---:|---:|
| `src/CrowdFund.sol` | 100.00% (55/55) | 100.00% (48/48) | 100.00% (52/52) | 100.00% (7/7) |
| `test/mocks/MockERC20.sol` | 100.00% (19/19) | 100.00% (20/20) | 100.00% (2/2) | 100.00% (5/5) |
| **Total** | **100.00% (74/74)** | **100.00% (68/68)** | **100.00% (54/54)** | **100.00% (12/12)** |

`MockERC20` is a minimal local token with `mint`, `balanceOf`, `approve`, `transfer` and `transferFrom`. It returns `false` (instead of reverting) when a transfer fails because of insufficient balance, allowance or the `failTransfers` flag set through `setFailTransfers(bool)`. That flag is what makes the `Transfer failed` revert paths in all four contract functions directly testable.

The frontend checks were also re-run for this release: `npm run typecheck`, `npm run lint` and `npm run build` all exit 0.

## Known limitations and trade-offs

- The contract has not been audited and is deployed only on Sepolia.
- The production deployment currently has `count() == 0`, verified with a read-only `cast call`. The write flows are implemented, gated by `simulateContract` and covered by the 55-test suite, but no campaign has been launched from the deployed UI yet, so the live wallet flow has not been exercised end-to-end.
- Zero-value `pledge` and `unpledge` calls are accepted; they do not change accounting.
- `count` is not decremented on cancel, so IDs remain unique and cancelled campaigns stay in the history.
- A campaign launched with `goal == 0` is immediately claimable by its creator after the deadline.
- Tokens that charge transfer fees or rebase balances are not supported: accounting assumes the exact requested amount arrives.
- Timing depends on `block.timestamp`, which validators can influence within a small range.
- Foundry's build linter reports the timestamp comparisons and the `Pledge` event emitted after the token transfer; neither prevents compilation, but both matter when reasoning about timing and log ordering.
- The contract's `IERC20` interface is intentionally minimal and declares only `transfer` and `transferFrom`.
- The frontend scans contract logs from the deploy block in chunks; an indexer or subgraph would be needed for a large campaign history.
- Only injected wallets are supported. WalletConnect and mobile wallet deep links are not configured.
- There is no CI workflow yet; the contract and frontend checks are run manually.

## Deployed contracts

### CrowdFund (current)

| Field | Value |
|---|---|
| Address | `0x6a1912c6c82D0a004828422B1CAB0453B5a82799` |
| Network | Ethereum Sepolia, chain id 11155111 |
| Deploy tx | [`0x3b2fd20753183088769db6450b06147c65bc24ad5c6a03142ba962481861646f`](https://sepolia.etherscan.io/tx/0x3b2fd20753183088769db6450b06147c65bc24ad5c6a03142ba962481861646f) |
| Deployer | `0x708f5b324aCcC61c9bfc30bF10653783e3680d4E` |
| Constructor argument | `_token = 0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB` |
| Compiler | solc 0.8.37 |
| Etherscan | [Verified source (Exact Match)](https://sepolia.etherscan.io/address/0x6a1912c6c82D0a004828422B1CAB0453B5a82799#code) |
| Blockscout | [Contract page](https://eth-sepolia.blockscout.com/address/0x6a1912c6c82D0a004828422B1CAB0453B5a82799?tab=contract) — verified via API (`is_fully_verified: true`) |
| Sourcify | [Exact Match](https://repo.sourcify.dev/contracts/full_match/11155111/0x6a1912c6c82D0a004828422B1CAB0453B5a82799/) |

A read-only `cast call` for `token()` on this address returns `0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB`, matching the constructor argument. A read-only `cast call` for `count()` returns `0`.

### Hassan (HSN) token

| Field | Value |
|---|---|
| Address | `0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB` |
| Role | Hassan (HSN) ERC-20 used as the funding token |
| Source project | [erc20-token-project](https://github.com/Hassan5737/erc20-token-project) |
| Etherscan | [Verified source (Exact Match)](https://sepolia.etherscan.io/address/0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB#code) |
| Blockscout | [Contract page](https://eth-sepolia.blockscout.com/address/0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB?tab=contract) — verified via API (`is_fully_verified: true`) |
| Sourcify | [Exact Match](https://repo.sourcify.dev/contracts/full_match/11155111/0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB/) |

### Deployment history

The earlier deployment `0x779fa97fd9A7a384F7c300d07705748bbf96Df18` is deprecated and is not the current contract.

## Repository structure

```text
crowdfunding/
├── src/
│   └── CrowdFund.sol
├── test/
│   ├── CrowdFund.t.sol
│   └── mocks/
│       └── MockERC20.sol
├── frontend/
│   ├── public/
│   ├── scripts/
│   │   └── generate-abi.mjs
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── pages/
│   ├── index.html
│   ├── package.json
│   └── vercel.json
├── assets/
│   └── screenshots/
├── script/
├── .env.example
├── .gitattributes
├── .gitignore
├── .gitmodules
├── LICENSE
├── Makefile
├── README.md
├── foundry.lock
└── foundry.toml
```

| Path | Purpose |
|---|---|
| `src/CrowdFund.sol` | The complete crowdfunding contract. |
| `test/CrowdFund.t.sol` | Foundry suite: unit, boundary, fuzz, revert-path and end-to-end tests. |
| `test/mocks/MockERC20.sol` | Minimal ERC-20 with a configurable transfer-failure flag. |
| `frontend/src/` | React app: pages, components, hooks, typed ABI and chain configuration. |
| `frontend/scripts/generate-abi.mjs` | Generates the typed ABI module from the compiled Foundry artifact. |
| `frontend/public/` | Static files served by Vite, including `robots.txt` and the favicon. |
| `frontend/vercel.json` | SPA rewrite, asset caching and security headers for Vercel. |
| `assets/screenshots/` | The four application screenshots used in this README. |
| `script/` | Present but currently empty; reserved for deployment scripts. |
| `Makefile` | `make deploy` and `make verify` recipes using variables from `.env`. |
| `foundry.toml` | Foundry project paths (`src`, `out`, `lib`). |
| `.env.example` | Template with the four deployment variables and placeholder values. |
| `.gitignore` | Excludes `.env`, Foundry output, caches, broadcast logs, editor files and the private project context file. |
| `.gitattributes` | Forces LF line endings for `Makefile` and shell scripts. |
| `.gitmodules` | Declares the `lib/forge-std` submodule. |
| `foundry.lock` | Foundry dependency lockfile. |
| `LICENSE` | MIT License, copyright 2026 Hassan Ahmed. |
| `README.md` | This document. |

`lib/` holds the `forge-std` submodule. `node_modules/`, `dist/`, `out/`, `cache/` and `broadcast/` are local build output and are not committed.

## Getting started

Prerequisites: [Git](https://git-scm.com/) and [Foundry](https://getfoundry.sh/).

```bash
git clone --recurse-submodules https://github.com/Hassan5737/crowdfunding.git
cd crowdfunding
git submodule update --init --recursive   # if you cloned without --recurse-submodules
forge install                            # if lib/forge-std is missing
forge build
forge test
forge coverage
forge fmt --check src test
```

The frontend has its own setup in [Frontend](#frontend).

## Configuration and deployment

Copy the template and fill in your own values. Never commit `.env`.

```text
RPC_URL=https://sepolia.example.invalid/v3/YOUR_PROJECT_ID
ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY
CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000
TOKEN_ADDRESS=0x0000000000000000000000000000000000000000
```

Deployment uses a Foundry keystore account named `hassanAccount`. Import it locally before deploying; no private key is stored in this repository.

```bash
cast wallet import hassanAccount --interactive
make deploy
make verify
```

Two details matter in the Makefile:

- `--constructor-args` must stay **last** in the `forge create` command. It is variadic, so any flag placed after it is treated as another constructor argument; forge then falls back to `http://localhost:8545/` and the deploy fails.
- The verify recipe is prefixed with `@` so the command line, including the Etherscan API key, is not echoed to the terminal.

The deployment command broadcasts a real transaction; verification is a separate publication step. Both are included for documentation only; no deployment or Make-based verification was run while preparing this README.

## Frontend

The frontend lives in [`frontend/`](frontend) and reads the deployed Sepolia contract directly. It is a static single-page app: no backend, no indexer and no database, so every number on screen comes from an RPC call or a contract event.

- **Campaign ledger** — every `Launch` event from the deployment block is read in chunks, then each campaign's live struct is fetched. Status filters and id search are kept in the URL.
- **Campaign detail** — progress against goal, timeline, creator, pledger list, your pledge, verification links and role-based actions.
- **State-aware actions** — buttons are enabled only when the contract rule allows the call. Otherwise the action stays disabled with a tooltip explaining what has to be true.
- **Simulate-first writes** — every action calls `simulateContract` before opening the wallet, so obvious reverts never reach the signing prompt.
- **Approve then pledge** — shows HSN balance and current allowance, approves the exact amount, then pledges. Unpledge supports partial and full withdrawals.
- **Exact revert strings** — contract reverts (`Not started`, `ended`, `Nothing to refund`, `Panic(0x11)`, …) are mapped to readable UI messages.
- **Create form** — goal in HSN, start and deadline pickers validated against chain time, a 90-day cap, a live duration preview, then launch and navigation to the new campaign by decoding the `Launch` event.
- **Activity** — public feed of launches, pledges, withdrawals, claims and refunds, plus a per-wallet view derived from the same logs.
- **Wallet and network handling** — injected wallets only, a site-wide wrong-network banner with a one-click switch to Sepolia, and inline transaction status with Etherscan and Blockscout links.

### Stack

| Layer | Technology |
|---|---|
| UI | React 19, TypeScript 5.9, React Router 7 |
| Build | Vite 8, `tsc -b` |
| Styling | Tailwind CSS v4 (CSS-first theme tokens), self-hosted Bricolage Grotesque, Inter and JetBrains Mono |
| Motion | Framer Motion, with `prefers-reduced-motion` support |
| Chain | wagmi 2, viem 2, TanStack Query 5 |
| Contract access | Typed ABI generated from the compiled Foundry artifact |
| Hosting | Vercel static build |

### Design system

- **Palette:** dark ink surfaces, a teal-to-violet signature gradient, and a warm ember accent for goals and success.
- **Surfaces:** glass cards, hairline borders, a subtle grid and noise texture.
- **Type:** display, body and tabular monospace faces, self-hosted so no font requests go to a third party.
- **Motion:** short entrance and route transitions that respect reduced-motion preferences.
- **Accessibility:** visible focus states, keyboard focus trapping in the connect dialog, labelled controls, ARIA tabs and responsive layouts tested down to mobile widths.
- **Numbers:** every value on screen is read from the chain or decoded from an event; no demo campaigns are shipped.

### Transactions and errors

Each write uses the same pipeline: validate locally, `simulateContract`, `writeContract`, then wait for the receipt. While the wallet is open or the transaction is confirming, the UI shows the state and, once mined, links to Etherscan and Blockscout. A transaction that reverts shows the contract's own reason when one exists.

The ABI is generated, not hand-written:

```bash
cd frontend
npm run abi
```

This reads `out/CrowdFund.sol/CrowdFund.json` after `forge build` and writes a typed module under `frontend/src/lib/abi/`.

### Run locally

Prerequisites: Node.js 20+ and npm.

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run lint
npm run build      # production bundle in frontend/dist
```

Only `VITE_`-prefixed public values are used; never put an Etherscan key or any secret in these files. Copy `frontend/.env.example` to `frontend/.env` and override if needed:

```text
VITE_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
VITE_CROWDFUND_ADDRESS=0x6a1912c6c82D0a004828422B1CAB0453B5a82799
VITE_TOKEN_ADDRESS=0x95Bea4C3757c5143d12dAD30Eb93bEf58B9e88fB
```

All three are optional: the app falls back to the public RPC and the deployed addresses in `frontend/src/lib/config.ts`. An invalid address throws at startup instead of silently reading the wrong contract.

### Deploy to Vercel

`frontend/vercel.json` configures the SPA rewrite (deep links such as `/campaigns/1` resolve to `index.html`), immutable caching for hashed assets and a small set of security headers.

| Setting | Value |
|---|---|
| Repository | `https://github.com/Hassan5737/crowdfunding` |
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Install Command | `npm install` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node.js Version | 20.x or newer |
| Environment Variables | Optional: the three `VITE_*` values above |

No contract deployment, wallet key or Etherscan API key is needed to build or host the frontend.

### Verification performed

- `npm run typecheck`, `npm run lint` and `npm run build` exit 0 on the committed tree.
- The production app was checked read-only on the live URL: `/`, `/campaigns`, `/create`, `/activity` and a campaign detail route return HTTP 200, render their pages and log no console errors.
- Lighthouse on the deployed landing page reports 100 for accessibility, best practices and SEO; the same three scores were measured locally while preparing the app.
- Wallet writes are implemented and simulated but were not broadcast while preparing this frontend; the deployed contract still has `count() == 0`.

## Skills demonstrated

- Solidity ^0.8.31 contract development with a fixed ERC-20 funding token
- Foundry unit, boundary, fuzz and end-to-end testing
- 100% line, statement, branch and function coverage on the contract
- Security-minded design: checks-effects-interactions, checked token returns, explicit existence checks
- Verified Sepolia deployment across Etherscan, Blockscout and Sourcify
- ERC-20 `transferFrom` / `transfer` integration and allowance handling
- Full-stack web3: React, TypeScript, wagmi, viem, Tailwind CSS, Framer Motion
- Typed contract integration with generated ABIs and simulate-before-send transaction flows
- Accessible, responsive UI work with keyboard support and reduced-motion handling
- Static deployment to Vercel with SPA rewrites and security headers

## Roadmap

- Add a CI workflow that runs `forge test`, `forge coverage`, `forge fmt --check` and the frontend typecheck, lint and build.
- Document a live end-to-end wallet walkthrough with real Sepolia transactions.
- Add a subgraph or indexer and paginate campaign history at scale.
- Run Slither and an independent audit before any mainnet use.
- Add optional campaign scenarios and additional fuzz invariants.

## Author and license

**Hassan Ahmed** — [GitHub](https://github.com/Hassan5737) · [LinkedIn](https://www.linkedin.com/in/hassan-ahmed-assad/)

Released under the [MIT License](LICENSE). Copyright (c) 2026 Hassan Ahmed.
