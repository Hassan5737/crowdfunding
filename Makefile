-include .env

.PHONY: deploy verify

deploy:
	forge create src/CrowdFund.sol:CrowdFund --account hassanAccount --rpc-url $(RPC_URL) --broadcast --constructor-args $(TOKEN_ADDRESS)

verify:
	@forge verify-contract \
	$(CONTRACT_ADDRESS) \
	src/CrowdFund.sol:CrowdFund \
	--chain sepolia \
	--etherscan-api-key $(ETHERSCAN_API_KEY) \
	--constructor-args $$(cast abi-encode "constructor(address)" $(TOKEN_ADDRESS)) \
	--watch