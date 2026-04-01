// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ConciliatorAgent
 * @notice On-chain registry and permissions for the Conciliator Agent.
 *         Teams authorize the agent to submit compromise proposals to their governance.
 */
contract ConciliatorAgent {
    struct AgentRegistration {
        address owner;
        bool active;
        uint256 registeredAt;
    }

    struct TeamAuthorization {
        address team;           // Team/project contract or multisig
        address agent;          // Registered agent address
        bool authorized;
        uint256 authorizedAt;
    }

    mapping(address => AgentRegistration) public agents;
    mapping(bytes32 => TeamAuthorization) public authorizations;

    event AgentRegistered(address indexed agent, address indexed owner);
    event AgentDeactivated(address indexed agent);
    event TeamAuthorized(address indexed team, address indexed agent);
    event TeamRevoked(address indexed team, address indexed agent);
    event CompromiseSubmitted(
        address indexed agent,
        address indexed team,
        string storageRoot,
        uint256 proposalCount
    );

    modifier onlyRegisteredAgent(address agent) {
        require(agents[agent].active, "Agent not registered or inactive");
        _;
    }

    modifier onlyAgentOwner(address agent) {
        require(agents[agent].owner == msg.sender, "Not agent owner");
        _;
    }

    /**
     * @notice Register a new conciliator agent
     * @param agent The address that will act as the agent (can be an EOA or contract)
     */
    function registerAgent(address agent) external {
        require(!agents[agent].active, "Agent already registered");

        agents[agent] = AgentRegistration({
            owner: msg.sender,
            active: true,
            registeredAt: block.timestamp
        });

        emit AgentRegistered(agent, msg.sender);
    }

    /**
     * @notice Deactivate an agent (only callable by agent owner)
     */
    function deactivateAgent(address agent) external onlyAgentOwner(agent) {
        agents[agent].active = false;
        emit AgentDeactivated(agent);
    }

    /**
     * @notice Authorize an agent to submit proposals for a team
     * @param agent The registered agent address
     * @dev Must be called by the team contract/multisig
     */
    function authorizeForTeam(address agent) external onlyRegisteredAgent(agent) {
        bytes32 key = keccak256(abi.encodePacked(msg.sender, agent));

        authorizations[key] = TeamAuthorization({
            team: msg.sender,
            agent: agent,
            authorized: true,
            authorizedAt: block.timestamp
        });

        emit TeamAuthorized(msg.sender, agent);
    }

    /**
     * @notice Revoke agent authorization for a team
     */
    function revokeForTeam(address agent) external {
        bytes32 key = keccak256(abi.encodePacked(msg.sender, agent));
        require(authorizations[key].authorized, "Not authorized");

        authorizations[key].authorized = false;
        emit TeamRevoked(msg.sender, agent);
    }

    /**
     * @notice Record a compromise submission on-chain (emits event with 0G Storage root)
     * @param team The team this compromise is for
     * @param storageRoot The 0G Storage root hash where full reasoning is stored
     * @param proposalCount Number of proposals that were conciliated
     */
    function recordCompromise(
        address team,
        string calldata storageRoot,
        uint256 proposalCount
    ) external {
        bytes32 key = keccak256(abi.encodePacked(team, msg.sender));
        require(authorizations[key].authorized, "Agent not authorized for this team");

        emit CompromiseSubmitted(msg.sender, team, storageRoot, proposalCount);
    }

    /**
     * @notice Check if an agent is authorized for a team
     */
    function isAuthorized(address team, address agent) external view returns (bool) {
        bytes32 key = keccak256(abi.encodePacked(team, agent));
        return authorizations[key].authorized;
    }
}
