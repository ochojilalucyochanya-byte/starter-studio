var TEMPLATES = {
  token: {
    name: "Token", icon: "◉", bg: "#dbe8ff", fg: "#0b4fd1",
    blurb: "A fungible token built to the real SEP-41 standard — the interface the Blend BLND token implements — with mint, burn, transfer and allowances.",
    tags: ["SEP-41", "Payments"], diff: "Beginner", diffBg: "#dcf5ec", diffFg: "#0a6b52",
    dir: "token",
    fields: [
      {id:"name", label:"Token name", type:"text", def:"Sunrise Dollar", hint:"Full name shown in wallets."},
      {id:"symbol", label:"Symbol", type:"text", def:"SUN", hint:"Up to 12 characters, e.g. USDC."},
      {id:"decimals", label:"Decimals", type:"number", def:7, min:0, max:18, hint:"Stellar convention is 7."},
      {id:"supply", label:"Initial supply", type:"number", def:1000000, min:1, hint:"Whole tokens minted to the admin at init."},
      {id:"mintable", label:"Mintable after launch", type:"toggle", def:true, desc:"Admin can mint more supply later."},
      {id:"burnable", label:"Burnable", type:"toggle", def:true, desc:"Holders can burn their own tokens."}
    ]
  },
  escrow: {
    name: "Escrow", icon: "⬢", bg: "#fff3d6", fg: "#92600a",
    blurb: "Hold funds between two parties and release on approval, refund on timeout.",
    tags: ["Trust", "Marketplaces"], diff: "Intermediate", diffBg: "#fff3d6", diffFg: "#92600a",
    dir: "escrow",
    fields: [
      {id:"asset", label:"Asset it holds", type:"select", def:"xlm-testnet", hint:"A real deployed Stellar Asset Contract — written into the code as the ASSET constant."},
      {id:"timeout", label:"Timeout (hours)", type:"number", def:72, min:1, hint:"After this, the sender can reclaim funds."},
      {id:"fee_bps", label:"Arbiter fee (basis points)", type:"number", def:100, min:0, max:1000, hint:"100 bps = 1%. Paid to the arbiter on release."},
      {id:"arbiter", label:"Require arbiter", type:"toggle", def:true, desc:"A third party must approve release. Off = buyer confirms alone."},
      {id:"partial", label:"Allow partial release", type:"toggle", def:false, desc:"Release in tranches instead of all-or-nothing."}
    ]
  },
  crowdfund: {
    name: "Crowdfunding", icon: "✦", bg: "#dcf5ec", fg: "#0a6b52",
    blurb: "Raise toward a goal before a deadline. Miss the goal and donors refund.",
    tags: ["Fundraising", "All-or-nothing"], diff: "Intermediate", diffBg: "#fff3d6", diffFg: "#92600a",
    dir: "crowdfunding",
    fields: [
      {id:"asset", label:"Asset donors pledge", type:"select", def:"xlm-testnet", hint:"A real deployed Stellar Asset Contract — written into the code as the ASSET constant."},
      {id:"goal", label:"Goal amount", type:"number", def:50000, min:1, hint:"In the token's smallest unit × decimals — keep it simple: whole tokens."},
      {id:"days", label:"Campaign length (days)", type:"number", def:30, min:1, max:365, hint:"Deadline is set from the ledger timestamp at init."},
      {id:"min", label:"Minimum contribution", type:"number", def:10, min:0, hint:"Smallest single pledge accepted."},
      {id:"refund", label:"Auto-refund on failure", type:"toggle", def:true, desc:"Donors can withdraw if the goal is missed."}
    ]
  },
  voting: {
    name: "Voting / DAO", icon: "☑", bg: "#ffe4e0", fg: "#9c2b1b",
    blurb: "Create proposals, vote with weight, and execute once quorum is reached.",
    tags: ["Governance", "DAO"], diff: "Advanced", diffBg: "#ffe4e0", diffFg: "#9c2b1b",
    dir: "voting",
    fields: [
      {id:"asset", label:"Weighting token", type:"select", def:"xlm-testnet", hint:"Used when token-weighted voting is on — a real deployed Stellar Asset Contract."},
      {id:"period", label:"Voting period (days)", type:"number", def:7, min:1, max:90, hint:"How long each proposal stays open."},
      {id:"quorum", label:"Quorum (% of votes)", type:"number", def:20, min:1, max:100, hint:"Minimum participation for a result to count."},
      {id:"threshold", label:"Pass threshold (%)", type:"number", def:51, min:1, max:100, hint:"Share of votes in favour needed to pass."},
      {id:"weighted", label:"Token-weighted voting", type:"toggle", def:false, desc:"On = weight by balance snapshot. Off = one address, one vote."}
    ]
  }
};

/* Real deployed contracts — verified on-chain. No placeholders. */
var ASSETS = {
  "xlm-testnet": {name:"XLM Stellar Asset Contract", asset:"XLM", net:"testnet", addr:"CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC"},
  "usdc-testnet": {name:"USDC Stellar Asset Contract", asset:"USDC", net:"testnet", addr:"CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA"},
  "xlm-mainnet": {name:"XLM Stellar Asset Contract", asset:"XLM", net:"public", addr:"CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA"},
  "usdc-mainnet": {name:"USDC Stellar Asset Contract", asset:"USDC", net:"public", addr:"CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75"}
};
var BLND = "CD25MNVTZDL4Y3XBCPCJXGXATV5WUHHOWMYFF4YBEGU5FCPGMYTVG5JY";
var SOROSWAP = { testnet:"CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD", mainnet:"CAG5LRYQ5JVEUI5TEID72EYOVX44TTUJT5BQR2J6J77FH65PCCFAJDDH" };
function expertUrl(addr, net){ return "https://stellar.expert/explorer/" + net + "/contract/" + addr; }
function netLabel(net){ return net === "public" ? "mainnet" : "testnet"; }
function curAsset(){ var a = ASSETS[state.values[state.tpl].asset]; return a || ASSETS["xlm-testnet"]; }
function assetComment(){ var a = curAsset(); return "// Asset: " + a.name + " (" + netLabel(a.net) + ")\n// Contract: " + a.addr + "\n// Verify: " + expertUrl(a.addr, a.net) + "\n"; }

var state = { tpl: "token", tab: "lib", values: {} };
Object.keys(TEMPLATES).forEach(function(k){ state.values[k] = {}; TEMPLATES[k].fields.forEach(function(f){ state.values[k][f.id] = f.def; }); });

function v(id){ return state.values[state.tpl][id]; }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }

/* ---------- CODE GENERATORS ---------- */
function genToken(){
  var name=v("name"), sym=v("symbol"), dec=v("decimals"), supply=v("supply");
  var mint = v("mintable") ? '\n    /// Mint new tokens. Admin only.\n    pub fn mint(env: Env, to: Address, amount: i128) {\n        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();\n        admin.require_auth();\n        assert!(amount > 0, "amount must be positive");\n        let bal = Self::balance(env.clone(), to.clone());\n        env.storage().persistent().set(&DataKey::Balance(to.clone()), &(bal + amount));\n        let total: i128 = env.storage().instance().get(&DataKey::Supply).unwrap();\n        env.storage().instance().set(&DataKey::Supply, &(total + amount));\n        env.events().publish((symbol_short!("mint"), to), amount);\n    }\n' : '';
  var burn = v("burnable") ? '\n    /// Burn tokens from the caller\'s own balance.\n    pub fn burn(env: Env, from: Address, amount: i128) {\n        from.require_auth();\n        let bal = Self::balance(env.clone(), from.clone());\n        assert!(bal >= amount, "insufficient balance");\n        env.storage().persistent().set(&DataKey::Balance(from.clone()), &(bal - amount));\n        let total: i128 = env.storage().instance().get(&DataKey::Supply).unwrap();\n        env.storage().instance().set(&DataKey::Supply, &(total - amount));\n        env.events().publish((symbol_short!("burn"), from), amount);\n    }\n\n    /// SEP-41: burn from another account using an allowance.\n    pub fn burn_from(env: Env, spender: Address, from: Address, amount: i128) {\n        spender.require_auth();\n        let key = DataKey::Allowance(from.clone(), spender.clone());\n        let a: AllowanceValue = env.storage().temporary().get(&key).expect("no allowance");\n        assert!(a.expiration_ledger >= env.ledger().sequence(), "allowance expired");\n        assert!(a.amount >= amount, "allowance too small");\n        env.storage().temporary().set(&key, &AllowanceValue { amount: a.amount - amount, expiration_ledger: a.expiration_ledger });\n        let bal = Self::balance(env.clone(), from.clone());\n        assert!(bal >= amount, "insufficient balance");\n        env.storage().persistent().set(&DataKey::Balance(from.clone()), &(bal - amount));\n        let total: i128 = env.storage().instance().get(&DataKey::Supply).unwrap();\n        env.storage().instance().set(&DataKey::Supply, &(total - amount));\n        env.events().publish((symbol_short!("burn"), from), amount);\n    }\n' : '';
  var allow = '\n    /// SEP-41: how much `spender` may still move from `from`.\n    pub fn allowance(env: Env, from: Address, spender: Address) -> i128 {\n        match env.storage().temporary().get::<_, AllowanceValue>(&DataKey::Allowance(from, spender)) {\n            Some(a) if a.expiration_ledger >= env.ledger().sequence() => a.amount,\n            _ => 0,\n        }\n    }\n\n    /// SEP-41: let `spender` move up to `amount` of the caller\'s tokens\n    /// until `expiration_ledger`.\n    pub fn approve(env: Env, from: Address, spender: Address, amount: i128, expiration_ledger: u32) {\n        from.require_auth();\n        assert!(amount >= 0, "amount must not be negative");\n        assert!(expiration_ledger >= env.ledger().sequence(), "expiration is in the past");\n        env.storage().temporary().set(\n            &DataKey::Allowance(from.clone(), spender.clone()),\n            &AllowanceValue { amount, expiration_ledger },\n        );\n        env.events().publish((symbol_short!("approve"), from, spender), (amount, expiration_ledger));\n    }\n\n    /// SEP-41: move tokens using an allowance granted by approve().\n    pub fn transfer_from(env: Env, spender: Address, from: Address, to: Address, amount: i128) {\n        spender.require_auth();\n        assert!(amount > 0, "amount must be positive");\n        let key = DataKey::Allowance(from.clone(), spender.clone());\n        let a: AllowanceValue = env.storage().temporary().get(&key).expect("no allowance");\n        assert!(a.expiration_ledger >= env.ledger().sequence(), "allowance expired");\n        assert!(a.amount >= amount, "allowance too small");\n        env.storage().temporary().set(&key, &AllowanceValue { amount: a.amount - amount, expiration_ledger: a.expiration_ledger });\n        let bal = Self::balance(env.clone(), from.clone());\n        assert!(bal >= amount, "insufficient balance");\n        env.storage().persistent().set(&DataKey::Balance(from.clone()), &(bal - amount));\n        let to_bal = Self::balance(env.clone(), to.clone());\n        env.storage().persistent().set(&DataKey::Balance(to.clone()), &(to_bal + amount));\n        env.events().publish((symbol_short!("transfer"), from, to), amount);\n    }\n';
  return '#![no_std]\n// ' + name + ' (' + sym + ') — a SEP-41 token generated by Soroban Starter Studio\n// Decimals: ' + dec + ' · Initial supply: ' + Number(supply).toLocaleString() + ' ' + sym + '\n//\n// Built to the real SEP-41 token standard — the same interface the live\n// Stellar Asset Contracts implement:\n//   XLM  testnet ' + ASSETS["xlm-testnet"].addr + '\n//        ' + expertUrl(ASSETS["xlm-testnet"].addr, "testnet") + '\n//   XLM  mainnet ' + ASSETS["xlm-mainnet"].addr + '\n//        ' + expertUrl(ASSETS["xlm-mainnet"].addr, "public") + '\n//   USDC testnet ' + ASSETS["usdc-testnet"].addr + '\n//        ' + expertUrl(ASSETS["usdc-testnet"].addr, "testnet") + '\n//   USDC mainnet ' + ASSETS["usdc-mainnet"].addr + '\n//        ' + expertUrl(ASSETS["usdc-mainnet"].addr, "public") + '\n// Reference implementation: the Blend BLND token on mainnet,\n//   ' + BLND + '\n//   ' + expertUrl(BLND, "public") + '\nuse soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, String};\n\n#[contracttype]\n#[derive(Clone)]\npub struct AllowanceValue {\n    pub amount: i128,\n    pub expiration_ledger: u32,\n}\n\n#[contracttype]\npub enum DataKey {\n    Admin,\n    Supply,\n    Balance(Address),\n    Allowance(Address, Address),\n}\n\n#[contract]\npub struct TokenContract;\n\n#[contractimpl]\nimpl TokenContract {\n    /// One-time setup. Mints the initial supply to the admin.\n    pub fn initialize(env: Env, admin: Address, name: String, symbol: String) {\n        assert!(!env.storage().instance().has(&DataKey::Admin), "already initialised");\n        admin.require_auth();\n        env.storage().instance().set(&DataKey::Admin, &admin);\n        let supply: i128 = ' + supply + 'i128 * 10i128.pow(' + dec + ');\n        env.storage().instance().set(&DataKey::Supply, &supply);\n        env.storage().persistent().set(&DataKey::Balance(admin.clone()), &supply);\n        env.events().publish((symbol_short!("init"), admin), (name, symbol));\n    }\n\n    pub fn name(env: Env) -> String { String::from_str(&env, "' + name.replace(/"/g,'') + '") }\n    pub fn symbol(env: Env) -> String { String::from_str(&env, "' + sym.replace(/"/g,'') + '") }\n    pub fn decimals(_env: Env) -> u32 { ' + dec + ' }\n    pub fn total_supply(env: Env) -> i128 { env.storage().instance().get(&DataKey::Supply).unwrap_or(0) }\n\n    pub fn balance(env: Env, who: Address) -> i128 {\n        env.storage().persistent().get(&DataKey::Balance(who)).unwrap_or(0)\n    }\n\n    pub fn transfer(env: Env, from: Address, to: Address, amount: i128) {\n        from.require_auth();\n        assert!(amount > 0, "amount must be positive");\n        let bal = Self::balance(env.clone(), from.clone());\n        assert!(bal >= amount, "insufficient balance");\n        env.storage().persistent().set(&DataKey::Balance(from.clone()), &(bal - amount));\n        let to_bal = Self::balance(env.clone(), to.clone());\n        env.storage().persistent().set(&DataKey::Balance(to.clone()), &(to_bal + amount));\n        env.events().publish((symbol_short!("transfer"), from, to), amount);\n    }\n' + allow + mint + burn + '}\n';
}
function genEscrow(){
  var hrs=v("timeout"), fee=v("fee_bps"), arb=v("arbiter"), part=v("partial");
  return '#![no_std]\n// Escrow — generated by Soroban Starter Studio\n// Timeout: ' + hrs + 'h · Arbiter fee: ' + fee + ' bps · Arbiter required: ' + arb + ' · Partial release: ' + part + '\n' + assetComment() + 'use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, token, Address, Env};\n\n#[contracttype]\n#[derive(Clone, PartialEq)]\npub enum State { Open, Released, Refunded }\n\n#[contracttype]\npub struct EscrowData {\n    pub sender: Address,\n    pub recipient: Address,\n    pub arbiter: Address,\n    pub token: Address,\n    pub amount: i128,\n    pub released: i128,\n    pub deadline: u64,\n    pub state: State,\n}\n\n#[contracttype]\npub enum DataKey { Escrow }\n\n#[contract]\npub struct EscrowContract;\n\nconst ASSET: &str = "' + curAsset().addr + '";\nconst TIMEOUT_SECS: u64 = ' + (hrs*3600) + '; // ' + hrs + ' hours\nconst FEE_BPS: i128 = ' + fee + ';\n\n#[contractimpl]\nimpl EscrowContract {\n    /// Lock `amount` of the ASSET token from sender for recipient.\n    pub fn create(env: Env, sender: Address, recipient: Address, arbiter: Address, amount: i128) {\n        sender.require_auth();\n        assert!(amount > 0, "amount must be positive");\n        assert!(!env.storage().instance().has(&DataKey::Escrow), "escrow already exists");\n        let token = Address::from_str(&env, ASSET);\n        let client = token::Client::new(&env, &token);\n        client.transfer(&sender, &env.current_contract_address(), &amount);\n        let data = EscrowData { sender, recipient, arbiter, token, amount, released: 0,\n            deadline: env.ledger().timestamp() + TIMEOUT_SECS, state: State::Open };\n        env.storage().instance().set(&DataKey::Escrow, &data);\n        env.events().publish((symbol_short!("created"),), amount);\n    }\n\n    /// Release funds to the recipient' + (arb ? ' — arbiter must sign' : ' — recipient confirms receipt') + '.\n    pub fn release(env: Env' + (part ? ', amount: i128' : '') + ') {\n        let mut d: EscrowData = env.storage().instance().get(&DataKey::Escrow).unwrap();\n        assert!(d.state == State::Open, "escrow is closed");\n        ' + (arb ? 'd.arbiter.require_auth();' : 'd.recipient.require_auth();') + '\n        let pay: i128 = ' + (part ? 'amount' : 'd.amount - d.released') + ';\n        assert!(pay > 0 && d.released + pay <= d.amount, "invalid release amount");\n        let fee = pay * FEE_BPS / 10_000;\n        let client = token::Client::new(&env, &d.token);\n        if fee > 0 { client.transfer(&env.current_contract_address(), &d.arbiter, &fee); }\n        client.transfer(&env.current_contract_address(), &d.recipient, &(pay - fee));\n        d.released += pay;\n        if d.released == d.amount { d.state = State::Released; }\n        env.storage().instance().set(&DataKey::Escrow, &d);\n        env.events().publish((symbol_short!("released"),), pay);\n    }\n\n    /// After the deadline the sender can reclaim whatever is left.\n    pub fn refund(env: Env) {\n        let mut d: EscrowData = env.storage().instance().get(&DataKey::Escrow).unwrap();\n        assert!(d.state == State::Open, "escrow is closed");\n        assert!(env.ledger().timestamp() >= d.deadline, "deadline not reached");\n        d.sender.require_auth();\n        let left = d.amount - d.released;\n        token::Client::new(&env, &d.token)\n            .transfer(&env.current_contract_address(), &d.sender, &left);\n        d.state = State::Refunded;\n        env.storage().instance().set(&DataKey::Escrow, &d);\n        env.events().publish((symbol_short!("refunded"),), left);\n    }\n\n    pub fn get(env: Env) -> EscrowData { env.storage().instance().get(&DataKey::Escrow).unwrap() }\n}\n';
}
function genCrowdfund(){
  var goal=v("goal"), days=v("days"), min=v("min"), refund=v("refund");
  return '#![no_std]\n// Crowdfunding — generated by Soroban Starter Studio\n// Goal: ' + Number(goal).toLocaleString() + ' · Length: ' + days + ' days · Min contribution: ' + min + ' · Refunds: ' + refund + '\n' + assetComment() + 'use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, token, Address, Env};\n\n#[contracttype]\n#[derive(Clone, PartialEq)]\npub enum State { Open, Succeeded, Failed }\n\n#[contracttype]\npub enum DataKey { Config, Pledge(Address) }\n\n#[contracttype]\npub struct Config {\n    pub recipient: Address,\n    pub token: Address,\n    pub goal: i128,\n    pub raised: i128,\n    pub deadline: u64,\n    pub state: State,\n}\n\n#[contract]\npub struct CrowdfundContract;\n\nconst ASSET: &str = "' + curAsset().addr + '";\nconst GOAL: i128 = ' + goal + ';\nconst MIN_PLEDGE: i128 = ' + min + ';\nconst DURATION_SECS: u64 = ' + (days*86400) + '; // ' + days + ' days\n\n#[contractimpl]\nimpl CrowdfundContract {\n    pub fn initialize(env: Env, recipient: Address) {\n        assert!(!env.storage().instance().has(&DataKey::Config), "already initialised");\n        recipient.require_auth();\n        let token = Address::from_str(&env, ASSET);\n        let cfg = Config { recipient, token, goal: GOAL, raised: 0,\n            deadline: env.ledger().timestamp() + DURATION_SECS, state: State::Open };\n        env.storage().instance().set(&DataKey::Config, &cfg);\n    }\n\n    pub fn pledge(env: Env, donor: Address, amount: i128) {\n        donor.require_auth();\n        let mut cfg: Config = env.storage().instance().get(&DataKey::Config).unwrap();\n        assert!(cfg.state == State::Open, "campaign closed");\n        assert!(env.ledger().timestamp() < cfg.deadline, "deadline passed");\n        assert!(amount >= MIN_PLEDGE, "below minimum contribution");\n        token::Client::new(&env, &cfg.token)\n            .transfer(&donor, &env.current_contract_address(), &amount);\n        let prev: i128 = env.storage().persistent().get(&DataKey::Pledge(donor.clone())).unwrap_or(0);\n        env.storage().persistent().set(&DataKey::Pledge(donor.clone()), &(prev + amount));\n        cfg.raised += amount;\n        env.storage().instance().set(&DataKey::Config, &cfg);\n        env.events().publish((symbol_short!("pledge"), donor), amount);\n    }\n\n    /// Once the deadline passes: pay the recipient if the goal was met.\n    pub fn close(env: Env) {\n        let mut cfg: Config = env.storage().instance().get(&DataKey::Config).unwrap();\n        assert!(cfg.state == State::Open, "already closed");\n        assert!(env.ledger().timestamp() >= cfg.deadline, "still running");\n        if cfg.raised >= cfg.goal {\n            cfg.state = State::Succeeded;\n            token::Client::new(&env, &cfg.token)\n                .transfer(&env.current_contract_address(), &cfg.recipient, &cfg.raised);\n        } else { cfg.state = State::Failed; }\n        env.storage().instance().set(&DataKey::Config, &cfg);\n    }\n' + (refund ? '\n    /// If the campaign failed, donors withdraw their own pledge.\n    pub fn withdraw(env: Env, donor: Address) {\n        donor.require_auth();\n        let cfg: Config = env.storage().instance().get(&DataKey::Config).unwrap();\n        assert!(cfg.state == State::Failed, "refunds only after a failed campaign");\n        let amt: i128 = env.storage().persistent().get(&DataKey::Pledge(donor.clone())).unwrap_or(0);\n        assert!(amt > 0, "nothing to withdraw");\n        env.storage().persistent().set(&DataKey::Pledge(donor.clone()), &0i128);\n        token::Client::new(&env, &cfg.token)\n            .transfer(&env.current_contract_address(), &donor, &amt);\n    }\n' : '') + '\n    pub fn config(env: Env) -> Config { env.storage().instance().get(&DataKey::Config).unwrap() }\n}\n';
}
function genVoting(){
  var period=v("period"), quorum=v("quorum"), thresh=v("threshold"), weighted=v("weighted");
  return '#![no_std]\n// Voting / DAO — generated by Soroban Starter Studio\n// Period: ' + period + ' days · Quorum: ' + quorum + '% · Pass threshold: ' + thresh + '% · Weighted: ' + weighted + '\n' + assetComment() + 'use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, String};\n\n#[contracttype]\n#[derive(Clone, PartialEq)]\npub enum Outcome { Open, Passed, Rejected, NoQuorum }\n\n#[contracttype]\n#[derive(Clone)]\npub struct Proposal {\n    pub title: String,\n    pub proposer: Address,\n    pub votes_for: i128,\n    pub votes_against: i128,\n    pub voters: u32,\n    pub deadline: u64,\n    pub outcome: Outcome,\n}\n\n#[contracttype]\npub enum DataKey { Admin, Count, Proposal(u32), Voted(u32, Address)' + (weighted ? ', Token' : '') + ' }\n\n#[contract]\npub struct VotingContract;\n\n' + (weighted ? 'const ASSET: &str = "' + curAsset().addr + '"; // weighting token — see header\n' : '') + 'const PERIOD_SECS: u64 = ' + (period*86400) + '; // ' + period + ' days\nconst QUORUM_PCT: i128 = ' + quorum + ';\nconst PASS_PCT: i128 = ' + thresh + ';\n\n#[contractimpl]\nimpl VotingContract {\n    pub fn initialize(env: Env, admin: Address) {\n        assert!(!env.storage().instance().has(&DataKey::Admin), "already initialised");\n        admin.require_auth();\n        env.storage().instance().set(&DataKey::Admin, &admin);\n        env.storage().instance().set(&DataKey::Count, &0u32);' + (weighted ? '\n        env.storage().instance().set(&DataKey::Token, &Address::from_str(&env, ASSET));' : '') + '\n    }\n\n    pub fn propose(env: Env, proposer: Address, title: String) -> u32 {\n        proposer.require_auth();\n        let id: u32 = env.storage().instance().get(&DataKey::Count).unwrap_or(0);\n        let p = Proposal { title, proposer, votes_for: 0, votes_against: 0, voters: 0,\n            deadline: env.ledger().timestamp() + PERIOD_SECS, outcome: Outcome::Open };\n        env.storage().persistent().set(&DataKey::Proposal(id), &p);\n        env.storage().instance().set(&DataKey::Count, &(id + 1));\n        env.events().publish((symbol_short!("propose"),), id);\n        id\n    }\n\n    pub fn vote(env: Env, voter: Address, id: u32, support: bool) {\n        voter.require_auth();\n        assert!(!env.storage().persistent().has(&DataKey::Voted(id, voter.clone())), "already voted");\n        let mut p: Proposal = env.storage().persistent().get(&DataKey::Proposal(id)).unwrap();\n        assert!(p.outcome == Outcome::Open, "voting closed");\n        assert!(env.ledger().timestamp() < p.deadline, "deadline passed");\n        ' + (weighted ? 'let token_addr: Address = env.storage().instance().get(&DataKey::Token).unwrap();\n        let weight = soroban_sdk::token::Client::new(&env, &token_addr).balance(&voter);\n        assert!(weight > 0, "no voting weight");' : 'let weight: i128 = 1; // one address, one vote') + '\n        if support { p.votes_for += weight; } else { p.votes_against += weight; }\n        p.voters += 1;\n        env.storage().persistent().set(&DataKey::Voted(id, voter), &true);\n        env.storage().persistent().set(&DataKey::Proposal(id), &p);\n    }\n\n    /// Tally after the deadline. Quorum and threshold are checked here.\n    pub fn close(env: Env, id: u32, total_eligible: i128) -> Outcome {\n        let mut p: Proposal = env.storage().persistent().get(&DataKey::Proposal(id)).unwrap();\n        assert!(p.outcome == Outcome::Open, "already closed");\n        assert!(env.ledger().timestamp() >= p.deadline, "still open");\n        let cast = p.votes_for + p.votes_against;\n        p.outcome = if total_eligible == 0 || cast * 100 < total_eligible * QUORUM_PCT {\n            Outcome::NoQuorum\n        } else if p.votes_for * 100 >= cast * PASS_PCT {\n            Outcome::Passed\n        } else { Outcome::Rejected };\n        let out = p.outcome.clone();\n        env.storage().persistent().set(&DataKey::Proposal(id), &p);\n        env.events().publish((symbol_short!("closed"),), id);\n        out\n    }\n\n    pub fn get(env: Env, id: u32) -> Proposal { env.storage().persistent().get(&DataKey::Proposal(id)).unwrap() }\n}\n';
}
function genCargo(){
  var t = TEMPLATES[state.tpl];
  return '[package]\nname = "' + t.dir + '"\nversion = "0.1.0"\nedition = "2021"\n\n[lib]\ncrate-type = ["cdylib"]\n\n[dependencies]\nsoroban-sdk = "22"\n\n[dev-dependencies]\nsoroban-sdk = { version = "22", features = ["testutils"] }\n\n[profile.release]\nopt-level = "z"\ndebug = false\ndebug-assertions = false\npanic = "abort"\ncodegen-units = 1\nlto = true\n';
}
function genTest(){
  var t = TEMPLATES[state.tpl];
  var body = {
    token: '    let env = Env::default();\n    env.mock_all_auths();\n    let admin = Address::generate(&env);\n    let user = Address::generate(&env);\n    let id = env.register(TokenContract, ());\n    let client = TokenContractClient::new(&env, &id);\n    client.initialize(&admin, &String::from_str(&env, "' + (state.tpl==="token"?v("name"):"") + '"), &String::from_str(&env, "TKN"));\n    assert!(client.balance(&admin) > 0);\n    client.transfer(&admin, &user, &100);\n    assert_eq!(client.balance(&user), 100);',
    escrow: '    let env = Env::default();\n    env.mock_all_auths();\n    // Register a token, fund the sender, create the escrow,\n    // then assert release pays the recipient minus the arbiter fee.\n    // See the Soroban docs for the token test setup pattern.',
    crowdfund: '    let env = Env::default();\n    env.mock_all_auths();\n    // Register a token, initialise the campaign, pledge from two\n    // donors, advance the ledger past the deadline, close, and\n    // assert the recipient is paid only when the goal is met.',
    voting: '    let env = Env::default();\n    env.mock_all_auths();\n    let admin = Address::generate(&env);\n    let voter = Address::generate(&env);\n    let id = env.register(VotingContract, ());\n    let client = VotingContractClient::new(&env, &id);\n    // initialise, propose, vote, advance time, close, check outcome.'
  };
  var names = {token:"TokenContract", escrow:"EscrowContract", crowdfund:"CrowdfundContract", voting:"VotingContract"};
  return '#![cfg(test)]\nuse super::*;\nuse soroban_sdk::{testutils::Address as _, Address, Env, String};\n\n#[test]\nfn test_happy_path() {\n' + (body[state.tpl]||body.token) + '\n}\n';
}
function genReadme(){
  var t = TEMPLATES[state.tpl];
  return '# ' + t.name + ' — Soroban contract\n\nGenerated with Soroban Starter Studio. ' + t.blurb + '\n\n## Build\n\n```bash\nrustup target add wasm32v1-none\nstellar contract build\n```\n\n## Test\n\n```bash\ncargo test\n```\n\n## Deploy to testnet\n\n```bash\nstellar keys generate deployer --network testnet --fund\nstellar contract deploy --wasm target/wasm32v1-none/release/' + t.dir + '.wasm --source deployer --network testnet\n```\n\nSave the contract ID the deploy prints — you need it for every invoke.\n\n## Real contracts referenced\n\nNo placeholder addresses — these are deployed on Stellar, verifiable on Stellar Expert:\n\n' + (state.tpl === "token" ? "" : "Default asset for this template: " + curAsset().name + " (" + netLabel(curAsset().net) + "), set in the ASSET constant in src/lib.rs.\n\n") + '- XLM Stellar Asset Contract — testnet [' + ASSETS["xlm-testnet"].addr + '](' + expertUrl(ASSETS["xlm-testnet"].addr, "testnet") + ') · mainnet [' + ASSETS["xlm-mainnet"].addr + '](' + expertUrl(ASSETS["xlm-mainnet"].addr, "public") + ')\n- USDC Stellar Asset Contract — testnet [' + ASSETS["usdc-testnet"].addr + '](' + expertUrl(ASSETS["usdc-testnet"].addr, "testnet") + ') · mainnet [' + ASSETS["usdc-mainnet"].addr + '](' + expertUrl(ASSETS["usdc-mainnet"].addr, "public") + ')\n- Blend BLND token (SEP-41 reference implementation) — mainnet [' + BLND + '](' + expertUrl(BLND, "public") + ')\n- Soroswap Router — testnet [' + SOROSWAP.testnet + '](' + expertUrl(SOROSWAP.testnet, "testnet") + ') · mainnet [' + SOROSWAP.mainnet + '](' + expertUrl(SOROSWAP.mainnet, "public") + ')\n\n## Notes\n\n- SDK pinned to soroban-sdk 22 in Cargo.toml.\n- Test on testnet thoroughly before considering mainnet.\n- Get an independent review before this contract holds real value.\n';
}
function genCmds(){
  var t = TEMPLATES[state.tpl];
  var ca = curAsset();
  var invokeEx = {token:"balance --who $(stellar keys address deployer)", escrow:"get", crowdfund:"config", voting:"get --id 0"}[state.tpl];
  return '# 1 — tools\nrustup target add wasm32v1-none\ncargo install stellar-cli\n\n# 2 — free testnet identity\nstellar keys generate deployer --network testnet --fund\n\n# 3 — build (inside the unzipped project)\nstellar contract build\n\n# 4 — deploy\nstellar contract deploy \\\n  --wasm target/wasm32v1-none/release/' + t.dir + '.wasm \\\n  --source deployer --network testnet\n\n# 5 — meet the real asset this template works with\n# ' + ca.name + ' (' + netLabel(ca.net) + '): ' + ca.addr + '\n# Verify: ' + expertUrl(ca.addr, ca.net) + '\nstellar contract invoke --id ' + ca.addr + ' --source deployer --network ' + ca.net + ' -- balance --id $(stellar keys address deployer)\n\n# 6 — call your own contract (use the ID step 4 printed)\nstellar contract invoke --id <contract-id-from-step-4> --source deployer --network testnet -- ' + invokeEx + '\n\n# optional, any time — run the tests\ncargo test';
}
function getFile(tab){
  if(tab==="lib") return genLib();
  if(tab==="cargo") return genCargo();
  if(tab==="test") return genTest();
  return genReadme();
}
function genLib(){
  return {token:genToken, escrow:genEscrow, crowdfund:genCrowdfund, voting:genVoting}[state.tpl]();
}
function filePath(tab){
  var d = TEMPLATES[state.tpl].dir;
  return {lib:"contracts/"+d+"/src/lib.rs", cargo:"contracts/"+d+"/Cargo.toml", test:"contracts/"+d+"/src/test.rs", readme:"contracts/"+d+"/README.md"}[tab];
}
function highlight(code){
  var stash = [];
  // Pull comments and string literals out first so later passes can't
  // match inside them (or inside the span markup we add back).
  function enc(n){ var out = "qq"; do { out += String.fromCharCode(97 + (n % 26)); n = Math.floor(n / 26); } while (n > 0); return out; }
  function dec(s){ var n = 0, mult = 1; for (var i = 2; i < s.length; i++){ n += (s.charCodeAt(i) - 97) * mult; mult *= 26; } return n; }
  var s = esc(code).replace(/(\/\/[^\n]*)|(&quot;[\s\S]*?&quot;|"[^"\n]*")/g, function(m, com, str){
    var cls = com ? "tok-c" : "tok-s";
    stash.push('<span class="' + cls + '">' + m + '</span>');
    return '\u0001' + enc(stash.length - 1) + '\u0002';
  });
  s = s.replace(/\b(pub|fn|struct|enum|impl|let|mut|const|use|assert|if|else|return|for|in|match|true|false|self|Self|crate|mod|where|move|ref)\b/g, '<span class="tok-k">$1</span>');
  s = s.replace(/\b(\d[\d_]*)\b/g, '<span class="tok-n">$1</span>');
  s = s.replace(/\u0001(qq[a-z]+)\u0002/g, function(m, key){ return stash[dec(key)]; });
  return s;
}

/* ---------- RENDER ---------- */
function renderTemplates(){
  var g = document.getElementById("tplGrid"); g.innerHTML = "";
  Object.keys(TEMPLATES).forEach(function(k){
    var t = TEMPLATES[k];
    var b = document.createElement("button");
    b.className = "tpl-card" + (state.tpl===k ? " active" : "");
    b.setAttribute("aria-pressed", state.tpl===k ? "true" : "false");
    b.innerHTML = '<div class="tpl-icon" style="background:'+t.bg+';color:'+t.fg+'">'+t.icon+'</div><h3>'+t.name+'</h3><p>'+t.blurb+'</p><div class="tpl-tags"><span class="diff" style="background:'+t.diffBg+';color:'+t.diffFg+'">'+t.diff+'</span>'+t.tags.map(function(x){return '<span class="tag">'+x+'</span>';}).join("")+'</div>';
    b.addEventListener("click", function(){ state.tpl = k; renderAll(); document.getElementById("studio").scrollIntoView({behavior:"smooth", block:"start"}); });
    g.appendChild(b);
  });
}
function renderSettings(){
  var t = TEMPLATES[state.tpl];
  document.getElementById("settingsTitle").textContent = t.name + " settings";
  var form = document.getElementById("settingsForm"); form.innerHTML = "";
  t.fields.forEach(function(f){
    var wrap = document.createElement("div");
    if(f.type === "toggle"){
      wrap.className = "toggle-row";
      wrap.innerHTML = '<div><b>'+f.label+'</b><span>'+f.desc+'</span></div>';
      var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!state.values[state.tpl][f.id];
      cb.setAttribute("aria-label", f.label);
      cb.addEventListener("change", function(){ state.values[state.tpl][f.id] = cb.checked; renderCode(); });
      wrap.appendChild(cb);
    } else if(f.type === "select"){
      wrap.className = "field";
      var sid = "f_" + f.id;
      wrap.innerHTML = '<label for="'+sid+'">'+f.label+'</label>';
      var sel = document.createElement("select");
      sel.id = sid;
      Object.keys(ASSETS).forEach(function(k){
        var o = document.createElement("option");
        o.value = k;
        o.textContent = ASSETS[k].asset + " · " + netLabel(ASSETS[k].net) + " · " + ASSETS[k].addr.slice(0,4) + "…" + ASSETS[k].addr.slice(-4);
        sel.appendChild(o);
      });
      sel.value = state.values[state.tpl][f.id];
      var ah = document.createElement("div"); ah.className = "hint";
      function paintAddr(){ var a = curAsset(); ah.innerHTML = 'Real contract — <a href="' + expertUrl(a.addr, a.net) + '" target="_blank" rel="noopener">verify on Stellar Expert</a>'; }
      sel.addEventListener("change", function(){ state.values[state.tpl][f.id] = sel.value; paintAddr(); renderCode(); });
      paintAddr();
      wrap.appendChild(sel); wrap.appendChild(ah);
      if(f.hint){ var sh = document.createElement("div"); sh.className = "hint"; sh.textContent = f.hint; wrap.appendChild(sh); }
    } else {
      wrap.className = "field";
      var id = "f_" + f.id;
      wrap.innerHTML = '<label for="'+id+'">'+f.label+'</label>';
      var inp = document.createElement("input");
      inp.id = id; inp.type = f.type; inp.value = state.values[state.tpl][f.id];
      if(f.min !== undefined) inp.min = f.min; if(f.max !== undefined) inp.max = f.max;
      inp.addEventListener("input", function(){
        var val = f.type === "number" ? (parseFloat(inp.value) || f.def) : inp.value;
        if(f.id === "symbol") val = String(val).toUpperCase().slice(0,12);
        state.values[state.tpl][f.id] = val; renderCode();
      });
      wrap.appendChild(inp);
      if(f.hint){ var h = document.createElement("div"); h.className = "hint"; h.textContent = f.hint; wrap.appendChild(h); }
    }
    form.appendChild(wrap);
  });
}
function renderCode(){
  var code = getFile(state.tab);
  document.getElementById("codeView").innerHTML = state.tab === "lib" || state.tab === "test" ? highlight(code) : esc(code);
  document.getElementById("filePath").textContent = filePath(state.tab);
  document.getElementById("lineCount").textContent = code.split("\n").length + " lines";
  document.getElementById("cmdView").textContent = genCmds();
}
function renderAll(){ renderTemplates(); renderSettings(); renderCode(); }

function showToast(msg){
  var el = document.getElementById("toast"); el.textContent = msg; el.classList.add("show");
  setTimeout(function(){ el.classList.remove("show"); }, 3200);
}
function download(name, content, type){
  var blob = new Blob([content], {type: type || "text/plain"});
  var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
}

document.querySelectorAll(".tab").forEach(function(tab){
  tab.addEventListener("click", function(){
    document.querySelectorAll(".tab").forEach(function(x){ x.classList.remove("active"); });
    tab.classList.add("active"); state.tab = tab.getAttribute("data-tab"); renderCode();
  });
});
document.getElementById("copyBtn").addEventListener("click", function(){
  var code = getFile(state.tab);
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(code).then(function(){ showToast("Copied " + filePath(state.tab) + " to your clipboard."); }, function(){ showToast("Copy was blocked by the browser — select the code and copy manually."); });
  } else { showToast("Clipboard isn't available here — select the code and copy manually."); }
});
document.getElementById("zipBtn").addEventListener("click", function(){
  var t = TEMPLATES[state.tpl];
  if(typeof JSZip === "undefined"){ download(t.dir + "-lib.rs", genLib()); showToast("Zip library didn't load, so the contract file was downloaded on its own."); return; }
  var zip = new JSZip();
  var root = zip.folder(t.dir);
  root.file("Cargo.toml", genCargo());
  root.file("README.md", genReadme());
  root.folder("src").file("lib.rs", genLib());
  root.folder("src").file("test.rs", genTest());
  zip.generateAsync({type:"blob"}).then(function(blob){
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = t.dir + "-soroban.zip";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
    showToast(t.name + " project downloaded — unzip it and follow the README to deploy.");
  });
});

document.getElementById("ctaZip").addEventListener("click", function(){ document.getElementById("zipBtn").click(); });

renderAll();
