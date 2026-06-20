 import { useState, useEffect } from "react";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const ABI = [
  "function registerLand(string _location, uint256 _area)",
  "function getLand(uint256 _landId) view returns (tuple(uint256 landId, string location, uint256 area, address owner, bool isRegistered))",
  "function transferOwnership(uint256 _landId, address _newOwner)",
  "function landCount() view returns (uint256)"
];

export default function App() {
  const [account, setAccount] = useState("");
  const [location, setLocation] = useState("");
  const [area, setArea] = useState("");
  const [landId, setLandId] = useState("");
  const [landInfo, setLandInfo] = useState(null);
  const [newOwner, setNewOwner] = useState("");
  const [transferId, setTransferId] = useState("");
  const [txHash, setTxHash] = useState("");
  const [loading, setLoading] = useState(false);
  const [registeredLands, setRegisteredLands] = useState([]);
  const [activeTab, setActiveTab] = useState("register");
  const [notification, setNotification] = useState(null);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const notify = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      setAccount(accounts[0]);
      notify("Wallet Connected Successfully 🦊");
    } else {
      notify("Please install MetaMask!", "error");
    }
  };

  const getContract = async (withSigner = false) => {
    const provider = new ethers.BrowserProvider(window.ethereum);
    if (withSigner) {
      const signer = await provider.getSigner();
      return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
    }
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
  };

  const registerLand = async () => {
    if (!location || !area) return notify("Fill all fields!", "error");
    try {
      setLoading(true);
      const contract = await getContract(true);
      const tx = await contract.registerLand(location, Number(area));
      setTxHash(tx.hash);
      await tx.wait();
      notify("Land Registered on Blockchain! ✅");
      setLocation(""); setArea("");
      fetchAllLands();
    } catch (e) {
      notify("Registration Failed! ❌", "error");
    } finally { setLoading(false); }
  };

  const getLand = async () => {
    if (!landId) return notify("Enter Land ID!", "error");
    try {
      const contract = await getContract();
      const land = await contract.getLand(Number(landId));
      setLandInfo(land);
    } catch (e) {
      notify("Land not found! ❌", "error");
    }
  };

  const transferOwnership = async () => {
    if (!transferId || !newOwner) return notify("Fill all fields!", "error");
    try {
      setLoading(true);
      const contract = await getContract(true);
      const tx = await contract.transferOwnership(Number(transferId), newOwner);
      setTxHash(tx.hash);
      await tx.wait();
      notify("Ownership Transferred! 🔄");
      setTransferId(""); setNewOwner("");
    } catch (e) {
      notify("Transfer Failed! ❌", "error");
    } finally { setLoading(false); }
  };

  const fetchAllLands = async () => {
    try {
      const contract = await getContract();
      const count = await contract.landCount();
      const lands = [];
      for (let i = 1; i <= Number(count); i++) {
        const land = await contract.getLand(i);
        lands.push(land);
      }
      setRegisteredLands(lands);
    } catch (e) { console.error(e); }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#050a0e",
      fontFamily: "'Segoe UI', sans-serif",
      color: "white",
      position: "relative",
      overflow: "hidden"
    }}>

      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideIn { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
        @keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes gridMove { 0%{transform:translateY(0)} 100%{transform:translateY(60px)} }
        @keyframes glow { 0%,100%{box-shadow:0 0 20px rgba(0,255,136,0.3)} 50%{box-shadow:0 0 40px rgba(0,255,136,0.6)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes rotate { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .card { animation: fadeIn 0.5s ease; }
        .tab-btn:hover { background: rgba(0,255,136,0.1) !important; color: #00ff88 !important; transition: all 0.2s; }
        .action-btn:hover { transform: translateY(-2px); transition: all 0.2s; filter: brightness(1.1); }
        input:focus { outline: none !important; border-color: #00ff88 !important; box-shadow: 0 0 0 2px rgba(0,255,136,0.2) !important; }
        .land-card:hover { border-color: #00ff88 !important; transform: translateY(-2px); transition: all 0.2s; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #050a0e; }
        ::-webkit-scrollbar-thumb { background: #00ff88; border-radius: 2px; }
      `}</style>

      {/* Topographic SVG Background */}
      <svg style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", opacity: 0.06, pointerEvents: "none", zIndex: 0 }}
        viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="topo" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
            <path d="M0,100 Q50,60 100,100 Q150,140 200,100" fill="none" stroke="#00ff88" strokeWidth="0.8"/>
            <path d="M0,80 Q50,40 100,80 Q150,120 200,80" fill="none" stroke="#00ff88" strokeWidth="0.5"/>
            <path d="M0,120 Q50,80 100,120 Q150,160 200,120" fill="none" stroke="#00ff88" strokeWidth="0.5"/>
            <path d="M0,60 Q50,20 100,60 Q150,100 200,60" fill="none" stroke="#00bfff" strokeWidth="0.4"/>
            <path d="M0,140 Q50,100 100,140 Q150,180 200,140" fill="none" stroke="#00bfff" strokeWidth="0.4"/>
            <circle cx="100" cy="100" r="2" fill="#00ff88" opacity="0.5"/>
            <circle cx="50" cy="60" r="1" fill="#00bfff" opacity="0.4"/>
            <circle cx="150" cy="140" r="1" fill="#00bfff" opacity="0.4"/>
          </pattern>
        </defs>
        <rect width="1440" height="900" fill="url(#topo)"/>
      </svg>

      {/* Grid overlay */}
      <svg style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", opacity: 0.04, pointerEvents: "none", zIndex: 0 }}
        viewBox="0 0 1440 900">
        <defs>
          <pattern id="grid" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#00ff88" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="1440" height="900" fill="url(#grid)"/>
      </svg>

      {/* Glow blobs */}
      <div style={{ position:"fixed", top:"-100px", left:"-100px", width:"400px", height:"400px",
        background:"radial-gradient(circle, rgba(0,255,136,0.08), transparent 70%)", borderRadius:"50%", pointerEvents:"none", zIndex:0 }}/>
      <div style={{ position:"fixed", bottom:"-100px", right:"-100px", width:"500px", height:"500px",
        background:"radial-gradient(circle, rgba(0,191,255,0.06), transparent 70%)", borderRadius:"50%", pointerEvents:"none", zIndex:0 }}/>

      {/* Notification */}
      {notification && (
        <div style={{
          position:"fixed", top:"20px", right:"20px", zIndex:1000,
          background: notification.type==="success" ? "rgba(0,20,10,0.95)" : "rgba(20,0,0,0.95)",
          border:`1px solid ${notification.type==="success" ? "#00ff88" : "#ff4444"}`,
          borderRadius:"10px", padding:"14px 20px",
          color: notification.type==="success" ? "#00ff88" : "#ff4444",
          fontWeight:"bold", fontSize:"0.9rem",
          boxShadow:`0 0 30px ${notification.type==="success" ? "rgba(0,255,136,0.3)" : "rgba(255,68,68,0.3)"}`,
          animation:"slideIn 0.3s ease", backdropFilter:"blur(10px)"
        }}>{notification.msg}</div>
      )}

      <div style={{ maxWidth:"1100px", margin:"0 auto", padding:"20px", position:"relative", zIndex:1 }}>

        {/* Top Bar */}
        <div style={{
          display:"flex", justifyContent:"space-between", alignItems:"center",
          background:"rgba(0,255,136,0.03)", border:"1px solid rgba(0,255,136,0.1)",
          borderRadius:"10px", padding:"10px 20px", marginBottom:"24px",
          backdropFilter:"blur(10px)"
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
            <div style={{ width:"8px", height:"8px", borderRadius:"50%", background:"#00ff88", animation:"blink 1.5s infinite" }}/>
            <span style={{ color:"#00ff88", fontSize:"0.75rem", fontFamily:"monospace" }}>SYSTEM ONLINE</span>
          </div>
          <span style={{ color:"#475569", fontSize:"0.75rem", fontFamily:"monospace" }}>
            {time.toLocaleTimeString()} IST
          </span>
          <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
            <span style={{ color:"#475569", fontSize:"0.75rem", fontFamily:"monospace" }}>NETWORK: HARDHAT LOCAL</span>
            <div style={{ width:"8px", height:"8px", borderRadius:"50%", background:"#00bfff", animation:"blink 2s infinite" }}/>
          </div>
        </div>

        {/* Header */}
        <div style={{ textAlign:"center", marginBottom:"36px", animation:"fadeIn 0.8s ease" }}>

          {/* Land + Chain Logo */}
          <div style={{ position:"relative", display:"inline-block", marginBottom:"16px" }}>
            <div style={{
              width:"80px", height:"80px", margin:"0 auto",
              background:"linear-gradient(135deg, rgba(0,255,136,0.15), rgba(0,191,255,0.15))",
              border:"2px solid rgba(0,255,136,0.4)",
              borderRadius:"20px", display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:"2.2rem", animation:"float 3s ease-in-out infinite",
              boxShadow:"0 0 40px rgba(0,255,136,0.2)"
            }}>🏔️</div>
            <div style={{
              position:"absolute", top:"-4px", right:"-4px",
              width:"24px", height:"24px",
              background:"rgba(0,191,255,0.2)", border:"1px solid #00bfff",
              borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:"0.7rem"
            }}>⛓</div>
          </div>

          <h1 style={{
            fontSize:"1.8rem", fontWeight:"900", margin:"0 0 6px", letterSpacing:"0px",
            fontFamily:"monospace",
            background:"linear-gradient(135deg, #00ff88, #00bfff, #00ff88)",
            backgroundSize:"200%",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
          }}>LANDCHAIN</h1>

          <div style={{
            display:"inline-block",
            border:"1px solid rgba(0,255,136,0.3)",
            borderRadius:"4px", padding:"4px 16px", marginBottom:"16px"
          }}>
            <span style={{ color:"#00ff88", fontSize:"0.7rem", fontFamily:"monospace", letterSpacing:"3px" }}>
              DECENTRALIZED LAND REGISTRY PROTOCOL
            </span>
          </div>

          <br/>

          {!account ? (
            <button className="action-btn" onClick={connectWallet} style={{
              background:"linear-gradient(135deg, rgba(0,255,136,0.15), rgba(0,191,255,0.15))",
              color:"#00ff88", border:"1px solid rgba(0,255,136,0.5)",
              padding:"14px 36px", borderRadius:"8px", cursor:"pointer",
              fontSize:"0.95rem", fontWeight:"bold", letterSpacing:"1px",
              boxShadow:"0 0 30px rgba(0,255,136,0.2)", backdropFilter:"blur(10px)"
            }}>
              🦊 CONNECT WALLET
            </button>
          ) : (
            <div style={{
              display:"inline-flex", alignItems:"center", gap:"10px",
              background:"rgba(0,255,136,0.05)", border:"1px solid rgba(0,255,136,0.2)",
              borderRadius:"8px", padding:"10px 20px", fontFamily:"monospace"
            }}>
              <div style={{ width:"8px", height:"8px", borderRadius:"50%", background:"#00ff88", boxShadow:"0 0 8px #00ff88", animation:"blink 1.5s infinite" }}/>
              <span style={{ color:"#00ff88", fontSize:"0.85rem" }}>{account.slice(0,8)}...{account.slice(-6)}</span>
              <span style={{ color:"#475569", fontSize:"0.75rem" }}>AUTHENTICATED</span>
            </div>
          )}
        </div>

        {account && (
          <>
            {/* TX Hash */}
            {txHash && (
              <div style={{
                background:"rgba(0,255,136,0.03)", border:"1px solid rgba(0,255,136,0.15)",
                borderRadius:"8px", padding:"10px 16px", marginBottom:"20px",
                fontSize:"0.75rem", color:"#00ff88", wordBreak:"break-all", fontFamily:"monospace"
              }}>
                ⛓ TX: {txHash}
              </div>
            )}

            {/* Stats */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"14px", marginBottom:"24px" }}>
              {[
                { label:"TOTAL PARCELS", value:registeredLands.length, icon:"🏠", color:"#00ff88" },
                { label:"NETWORK", value:"HARDHAT", icon:"⛓️", color:"#00bfff" },
                { label:"STATUS", value:"LIVE", icon:"●", color:"#00ff88" }
              ].map((s,i) => (
                <div key={i} style={{
                  background:"rgba(0,255,136,0.03)", border:"1px solid rgba(0,255,136,0.1)",
                  borderRadius:"10px", padding:"16px", textAlign:"center",
                  backdropFilter:"blur(10px)"
                }}>
                  <div style={{ fontSize:"1.4rem", marginBottom:"6px" }}>{s.icon}</div>
                  <div style={{ fontSize:"1.4rem", fontWeight:"900", color:s.color, fontFamily:"monospace" }}>{s.value}</div>
                  <div style={{ fontSize:"0.65rem", color:"#475569", letterSpacing:"1px", fontFamily:"monospace" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div style={{
              display:"flex", gap:"6px", marginBottom:"20px",
              background:"rgba(0,0,0,0.4)", borderRadius:"10px", padding:"6px",
              border:"1px solid rgba(0,255,136,0.1)"
            }}>
              {[
                { id:"register", label:"📝 REGISTER" },
                { id:"view", label:"🔍 VIEW" },
                { id:"transfer", label:"🔄 TRANSFER" },
                { id:"all", label:"📋 ALL PARCELS" }
              ].map(tab => (
                <button key={tab.id} className="tab-btn" onClick={() => setActiveTab(tab.id)} style={{
                  flex:1, padding:"10px", border:"none", borderRadius:"8px", cursor:"pointer",
                  fontWeight:"bold", fontSize:"0.75rem", letterSpacing:"1px", fontFamily:"monospace",
                  background: activeTab===tab.id ? "rgba(0,255,136,0.15)" : "transparent",
                  color: activeTab===tab.id ? "#00ff88" : "#475569",
                  borderBottom: activeTab===tab.id ? "2px solid #00ff88" : "2px solid transparent"
                }}>{tab.label}</button>
              ))}
            </div>

            {/* Register */}
            {activeTab==="register" && (
              <div className="card" style={{
                background:"rgba(0,10,5,0.8)", border:"1px solid rgba(0,255,136,0.15)",
                borderRadius:"16px", padding:"28px", backdropFilter:"blur(20px)"
              }}>
                <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"24px" }}>
                  <div style={{ width:"4px", height:"24px", background:"#00ff88", borderRadius:"2px" }}/>
                  <h3 style={{ color:"#00ff88", margin:0, fontFamily:"monospace", letterSpacing:"2px" }}>REGISTER LAND PARCEL</h3>
                </div>
                {[
                  { placeholder:"📍 Location (e.g. Chennai, Tamil Nadu)", value:location, onChange:e=>setLocation(e.target.value), type:"text" },
                  { placeholder:"📐 Area in sq.ft (e.g. 2400)", value:area, onChange:e=>setArea(e.target.value), type:"number" }
                ].map((inp,i) => (
                  <input key={i} type={inp.type} placeholder={inp.placeholder} value={inp.value} onChange={inp.onChange}
                    style={{
                      width:"100%", padding:"14px 16px", borderRadius:"8px",
                      border:"1px solid rgba(0,255,136,0.15)", background:"rgba(0,255,136,0.03)",
                      color:"white", marginBottom:"14px", fontSize:"0.9rem",
                      boxSizing:"border-box", fontFamily:"monospace"
                    }}/>
                ))}
                <button className="action-btn" onClick={registerLand} disabled={loading} style={{
                  width:"100%", padding:"14px", border:"1px solid rgba(0,255,136,0.4)",
                  borderRadius:"8px", cursor:loading?"not-allowed":"pointer",
                  background:loading?"rgba(0,255,136,0.05)":"linear-gradient(135deg, rgba(0,255,136,0.2), rgba(0,191,255,0.1))",
                  color:"#00ff88", fontWeight:"bold", fontSize:"0.9rem",
                  letterSpacing:"2px", fontFamily:"monospace",
                  boxShadow:loading?"none":"0 0 20px rgba(0,255,136,0.15)"
                }}>
                  {loading ? "⏳ BROADCASTING TO BLOCKCHAIN..." : "⛓ REGISTER ON BLOCKCHAIN"}
                </button>
              </div>
            )}

            {/* View */}
            {activeTab==="view" && (
              <div className="card" style={{
                background:"rgba(0,5,15,0.8)", border:"1px solid rgba(0,191,255,0.15)",
                borderRadius:"16px", padding:"28px", backdropFilter:"blur(20px)"
              }}>
                <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"24px" }}>
                  <div style={{ width:"4px", height:"24px", background:"#00bfff", borderRadius:"2px" }}/>
                  <h3 style={{ color:"#00bfff", margin:0, fontFamily:"monospace", letterSpacing:"2px" }}>QUERY LAND RECORD</h3>
                </div>
                <input type="number" placeholder="🆔 Enter Parcel ID" value={landId} onChange={e=>setLandId(e.target.value)}
                  style={{ width:"100%", padding:"14px 16px", borderRadius:"8px",
                    border:"1px solid rgba(0,191,255,0.15)", background:"rgba(0,191,255,0.03)",
                    color:"white", marginBottom:"14px", fontSize:"0.9rem",
                    boxSizing:"border-box", fontFamily:"monospace" }}/>
                <button className="action-btn" onClick={getLand} style={{
                  width:"100%", padding:"14px", border:"1px solid rgba(0,191,255,0.4)",
                  borderRadius:"8px", cursor:"pointer",
                  background:"linear-gradient(135deg, rgba(0,191,255,0.15), rgba(0,100,200,0.1))",
                  color:"#00bfff", fontWeight:"bold", fontSize:"0.9rem",
                  letterSpacing:"2px", fontFamily:"monospace",
                  boxShadow:"0 0 20px rgba(0,191,255,0.15)"
                }}>🔍 QUERY BLOCKCHAIN</button>

                {landInfo && (
                  <div style={{
                    marginTop:"20px", background:"rgba(0,191,255,0.03)",
                    border:"1px solid rgba(0,191,255,0.2)", borderRadius:"12px", padding:"20px"
                  }}>
                    <div style={{ color:"#00bfff", fontSize:"0.7rem", fontFamily:"monospace", letterSpacing:"3px", marginBottom:"16px" }}>
                      ◆ LAND RECORD FOUND ◆
                    </div>
                    {[
                      { label:"PARCEL ID", value:landInfo[0].toString() },
                      { label:"LOCATION", value:landInfo[1] },
                      { label:"AREA", value:`${landInfo[2].toString()} sq.ft` },
                      { label:"OWNER", value:landInfo[3] },
                    ].map((item,i) => (
                      <div key={i} style={{
                        display:"flex", justifyContent:"space-between", alignItems:"center",
                        padding:"10px 0", borderBottom:i<3?"1px solid rgba(0,191,255,0.08)":"none"
                      }}>
                        <span style={{ color:"#475569", fontSize:"0.75rem", fontFamily:"monospace", letterSpacing:"1px" }}>{item.label}</span>
                        <span style={{ color:"#e2e8f0", fontSize:"0.82rem", maxWidth:"60%", textAlign:"right", wordBreak:"break-all", fontFamily:"monospace" }}>{item.value}</span>
                      </div>
                    ))}
                    <div style={{ marginTop:"14px", textAlign:"center" }}>
                      <span style={{
                        background:"rgba(0,255,136,0.08)", color:"#00ff88",
                        padding:"4px 16px", borderRadius:"4px", fontSize:"0.7rem",
                        fontFamily:"monospace", letterSpacing:"2px",
                        border:"1px solid rgba(0,255,136,0.2)"
                      }}>✓ VERIFIED ON BLOCKCHAIN</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Transfer */}
            {activeTab==="transfer" && (
              <div className="card" style={{
                background:"rgba(10,5,0,0.8)", border:"1px solid rgba(255,165,0,0.15)",
                borderRadius:"16px", padding:"28px", backdropFilter:"blur(20px)"
              }}>
                <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"24px" }}>
                  <div style={{ width:"4px", height:"24px", background:"#ffa500", borderRadius:"2px" }}/>
                  <h3 style={{ color:"#ffa500", margin:0, fontFamily:"monospace", letterSpacing:"2px" }}>TRANSFER OWNERSHIP</h3>
                </div>
                <div style={{
                  background:"rgba(255,165,0,0.05)", border:"1px solid rgba(255,165,0,0.15)",
                  borderRadius:"8px", padding:"12px", marginBottom:"16px", fontSize:"0.75rem",
                  color:"#ffa500", fontFamily:"monospace"
                }}>
                  ⚠ WARNING: This action is irreversible on blockchain
                </div>
                {[
                  { placeholder:"🆔 Land Parcel ID", value:transferId, onChange:e=>setTransferId(e.target.value), type:"number" },
                  { placeholder:"👤 New Owner Wallet Address (0x...)", value:newOwner, onChange:e=>setNewOwner(e.target.value), type:"text" }
                ].map((inp,i) => (
                  <input key={i} type={inp.type} placeholder={inp.placeholder} value={inp.value} onChange={inp.onChange}
                    style={{ width:"100%", padding:"14px 16px", borderRadius:"8px",
                      border:"1px solid rgba(255,165,0,0.15)", background:"rgba(255,165,0,0.03)",
                      color:"white", marginBottom:"14px", fontSize:"0.9rem",
                      boxSizing:"border-box", fontFamily:"monospace" }}/>
                ))}
                <button className="action-btn" onClick={transferOwnership} disabled={loading} style={{
                  width:"100%", padding:"14px", border:"1px solid rgba(255,165,0,0.4)",
                  borderRadius:"8px", cursor:loading?"not-allowed":"pointer",
                  background:loading?"rgba(255,165,0,0.05)":"linear-gradient(135deg, rgba(255,165,0,0.2), rgba(255,100,0,0.1))",
                  color:"#ffa500", fontWeight:"bold", fontSize:"0.9rem",
                  letterSpacing:"2px", fontFamily:"monospace"
                }}>
                  {loading ? "⏳ PROCESSING..." : "🔄 EXECUTE TRANSFER"}
                </button>
              </div>
            )}

            {/* All Lands */}
            {activeTab==="all" && (
              <div className="card" style={{
                background:"rgba(0,5,10,0.8)", border:"1px solid rgba(0,255,136,0.1)",
                borderRadius:"16px", padding:"28px", backdropFilter:"blur(20px)"
              }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                    <div style={{ width:"4px", height:"24px", background:"#00ff88", borderRadius:"2px" }}/>
                    <h3 style={{ color:"#00ff88", margin:0, fontFamily:"monospace", letterSpacing:"2px" }}>LAND REGISTRY DATABASE</h3>
                  </div>
                  <button onClick={fetchAllLands} style={{
                    background:"rgba(0,255,136,0.08)", border:"1px solid rgba(0,255,136,0.2)",
                    color:"#00ff88", padding:"8px 16px", borderRadius:"6px",
                    cursor:"pointer", fontSize:"0.75rem", fontFamily:"monospace", letterSpacing:"1px"
                  }}>⟳ SYNC</button>
                </div>
                {registeredLands.length===0 ? (
                  <div style={{ textAlign:"center", padding:"40px", color:"#475569", fontFamily:"monospace" }}>
                    <div style={{ fontSize:"2rem", marginBottom:"12px" }}>◻</div>
                    <p style={{ letterSpacing:"2px", fontSize:"0.8rem" }}>NO RECORDS FOUND</p>
                    <p style={{ fontSize:"0.7rem", color:"#334155" }}>Register a land parcel to begin</p>
                  </div>
                ) : (
                  registeredLands.map((land,i) => (
                    <div key={i} className="land-card" style={{
                      background:"rgba(0,255,136,0.02)", border:"1px solid rgba(0,255,136,0.08)",
                      borderRadius:"10px", padding:"16px", marginBottom:"10px", cursor:"pointer"
                    }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                          <span style={{
                            background:"rgba(0,255,136,0.1)", color:"#00ff88",
                            padding:"2px 10px", borderRadius:"4px",
                            fontSize:"0.7rem", fontFamily:"monospace"
                          }}>#{land[0].toString()}</span>
                          <span style={{ fontWeight:"bold", color:"#e2e8f0", fontFamily:"monospace", fontSize:"0.85rem" }}>
                            {land[1]}
                          </span>
                        </div>
                        <span style={{ color:"#00ff88", fontSize:"0.75rem", fontFamily:"monospace" }}>VERIFIED ✓</span>
                      </div>
                      <div style={{ marginTop:"8px", fontSize:"0.75rem", color:"#475569", fontFamily:"monospace" }}>
                        AREA: {land[2].toString()} sq.ft &nbsp;|&nbsp; OWNER: {land[3].slice(0,12)}...
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}

        {/* Footer */}
        <div style={{ textAlign:"center", marginTop:"40px", fontFamily:"monospace", fontSize:"0.7rem", color:"#1e293b", letterSpacing:"2px" }}>
          BUILT BY <span style={{ color:"#00ff88" }}>KISHORE</span> | LANDCHAIN v1.0 | ETHEREUM BLOCKCHAIN ⛓
        </div>
      </div>
    </div>
  );
}