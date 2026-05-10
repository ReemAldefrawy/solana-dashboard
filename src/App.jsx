import { useState } from 'react'
import { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js'
import './App.css'

function App() {

  const [walletAddress, setWalletAddress] = useState('')
  const [balance, setBalance] = useState(null)
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [transactions, setTransactions] = useState([])

  async function getTransactions(address) {
    const connection = new Connection("https://api.devnet.solana.com")
    const signatures = await connection.getSignaturesForAddress(
      new PublicKey(address),
      { limit: 5 }
    )
    setTransactions(signatures)
  }

  async function connectWallet() {
    if (!window.solana) {
      alert("Please install Phantom Wallet first!")
      return
    }
    const response = await window.solana.connect()
    const address = response.publicKey.toString()
    setWalletAddress(address)
    const connection = new Connection("https://api.devnet.solana.com")
    const walletBalance = await connection.getBalance(new PublicKey(address))
    setBalance(walletBalance / LAMPORTS_PER_SOL)
    await getTransactions(address)
  }

  async function sendSOL() {
    if (!walletAddress) {
      alert("Connect your wallet first!")
      return
    }
    const connection = new Connection("https://api.devnet.solana.com")
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: new PublicKey(walletAddress),
        toPubkey: new PublicKey(toAddress),
        lamports: amount * LAMPORTS_PER_SOL,
      })
    )
    const { blockhash } = await connection.getLatestBlockhash()
    transaction.recentBlockhash = blockhash
    transaction.feePayer = new PublicKey(walletAddress)
    const signed = await window.solana.signTransaction(transaction)
    const signature = await connection.sendRawTransaction(signed.serialize())
    alert("Sent! Signature: " + signature)
    const newBalance = await connection.getBalance(new PublicKey(walletAddress))
    setBalance(newBalance / LAMPORTS_PER_SOL)
    await getTransactions(walletAddress)
  }

  return (
    <div className="app">
      <div className="container">

        <h1 className="title">Solana Dashboard 🚀</h1>

        <button className="connect-btn" onClick={connectWallet}>
          {walletAddress ? "✅ Connected" : "Connect Wallet"}
        </button>

        {walletAddress && (
          <>
            <div className="card">
              <p className="label">Wallet Address</p>
              <p className="value">{walletAddress}</p>
              <p className="label">Balance</p>
              <p className="balance">{balance} SOL</p>
            </div>

            <div className="card">
              <p className="section-title">Send SOL</p>
              <input
                className="input"
                placeholder="Recipient Address"
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
              />
              <input
                className="input"
                placeholder="Amount (SOL)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <button className="send-btn" onClick={sendSOL}>
                Send SOL ➜
              </button>
            </div>

            <div className="card">
              <p className="section-title">Last Transactions</p>
              {transactions.map((tx) => (
                <div key={tx.signature} className="tx-card">
                  <p className="tx-signature">{tx.signature}</p>
                  <p className="tx-date">
                    {new Date(tx.blockTime * 1000).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

      </div>
    </div>
  )
}

export default App