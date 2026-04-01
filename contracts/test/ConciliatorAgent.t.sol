// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/ConciliatorAgent.sol";

contract ConciliatorAgentTest is Test {
    ConciliatorAgent public registry;
    address public owner = address(1);
    address public agent = address(2);
    address public team = address(3);

    function setUp() public {
        registry = new ConciliatorAgent();
    }

    function test_registerAgent() public {
        vm.prank(owner);
        registry.registerAgent(agent);

        (address regOwner, bool active, ) = registry.agents(agent);
        assertEq(regOwner, owner);
        assertTrue(active);
    }

    function test_authorizeAndSubmit() public {
        vm.prank(owner);
        registry.registerAgent(agent);

        vm.prank(team);
        registry.authorizeForTeam(agent);

        assertTrue(registry.isAuthorized(team, agent));

        vm.prank(agent);
        registry.recordCompromise(team, "0xabc123storagehash", 3);
    }

    function test_revokeAuthorization() public {
        vm.prank(owner);
        registry.registerAgent(agent);

        vm.prank(team);
        registry.authorizeForTeam(agent);

        vm.prank(team);
        registry.revokeForTeam(agent);

        assertFalse(registry.isAuthorized(team, agent));
    }

    function test_revert_unauthorizedSubmit() public {
        vm.prank(owner);
        registry.registerAgent(agent);

        vm.prank(agent);
        vm.expectRevert("Agent not authorized for this team");
        registry.recordCompromise(team, "0xabc", 2);
    }
}
