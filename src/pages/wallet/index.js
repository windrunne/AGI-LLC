import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Button, Form, Alert, Spinner, Modal, Badge } from 'react-bootstrap';
import { FaWallet, FaPaperPlane, FaDownload, FaCopy, FaHistory, FaQrcode } from 'react-icons/fa';

import "./index.css";
import Header from "../../components/header";
import Footer from "../../components/footer";

function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendForm, setSendForm] = useState({
    toAddress: "",
    amount: "",
    gasPrice: "standard"
  });
  const [sending, setSending] = useState(false);
  
  const [transactions, setTransactions] = useState([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  
  const [gasPrices, setGasPrices] = useState({});
  const [gasLoading, setGasLoading] = useState(false);
  
  const [copied, setCopied] = useState("");

  const userId = "test-user";

  useEffect(() => {
    initializeWallet();
    fetchGasPrices();
  }, []);

  const initializeWallet = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3003/api/wallet/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setWallet(data.wallet);
        fetchTransactions();
      } else {
        await createWallet();
      }
    } catch (error) {
      setError("Failed to initialize wallet");
      console.error("Wallet initialization error:", error);
    } finally {
      setLoading(false);
    }
  };

  const createWallet = async () => {
    try {
      const response = await fetch("http://localhost:3003/api/wallet/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId })
      });
      
      if (response.ok) {
        const data = await response.json();
        setWallet(data.wallet);
        setSuccess("New wallet created successfully!");
      } else {
        throw new Error("Failed to create wallet");
      }
    } catch (error) {
      setError("Failed to create wallet");
      console.error("Create wallet error:", error);
    }
  };

  const fetchTransactions = async () => {
    setHistoryLoading(true);
    try {
      const response = await fetch(`http://localhost:3003/api/wallet/transactions/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions);
      }
    } catch (error) {
      console.error("Fetch transactions error:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchGasPrices = async () => {
    setGasLoading(true);
    try {
      const response = await fetch("http://localhost:3003/api/wallet/gas-price");
      if (response.ok) {
        const data = await response.json();
        setGasPrices(data.gasPrice);
      }
    } catch (error) {
      console.error("Fetch gas prices error:", error);
    } finally {
      setGasLoading(false);
    }
  };

  const handleSendTransaction = async (e) => {
    e.preventDefault();
    setSending(true);
    setError("");
    
    try {
      const response = await fetch("http://localhost:3003/api/wallet/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          toAddress: sendForm.toAddress,
          amount: sendForm.amount,
          gasPrice: gasPrices[sendForm.gasPrice]
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setSuccess(`Transaction sent successfully! Hash: ${data.transaction.hash}`);
        setShowSendModal(false);
        setSendForm({ toAddress: "", amount: "", gasPrice: "standard" });
        
        setTimeout(() => {
          initializeWallet();
        }, 2000);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.msg || "Failed to send transaction");
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setSending(false);
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(""), 2000);
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: "warning",
      confirmed: "success",
      failed: "danger"
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  if (loading) {
    return (
      <div>
        <Header />
        <div className="wallet-loading">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p>Initializing your wallet...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Header />
      
      <div className="wallet_section layout_padding">
        <Container>
          <Row>
            <Col md={12}>
              <div className="wallet_header">
                <h1 className="wallet_title">
                  <FaWallet className="wallet_icon" />
                  ETH Wallet
                </h1>
                <p className="wallet_subtitle">Manage your Ethereum assets securely</p>
              </div>
            </Col>
          </Row>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert variant="success" dismissible onClose={() => setSuccess("")}>
              {success}
            </Alert>
          )}

          {wallet && (
            <Row>
              <Col lg={4} md={6}>
                <Card className="wallet_card overview_card">
                  <Card.Body>
                    <div className="wallet_address_section">
                      <h5>Wallet Address</h5>
                      <div className="address_container">
                        <code className="wallet_address">
                          {formatAddress(wallet.address)}
                        </code>
                        <div className="address_actions">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => copyToClipboard(wallet.address, "address")}
                            title="Copy Address"
                          >
                            {copied === "address" ? "Copied!" : <FaCopy />}
                          </Button>
                          <Button
                            variant="outline-info"
                            size="sm"
                            onClick={() => setShowHistoryModal(true)}
                            title="View QR Code"
                          >
                            <FaQrcode />
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="wallet_balance_section">
                      <h5>Balance</h5>
                      <div className="balance_amount">
                        <span className="eth_amount">{parseFloat(wallet.balance).toFixed(6)}</span>
                        <span className="eth_symbol">ETH</span>
                      </div>
                      <small className="text-muted">
                        ≈ ${(parseFloat(wallet.balance) * 2000).toFixed(2)} USD
                      </small>
                    </div>

                    <div className="wallet_actions">
                      <Button
                        variant="primary"
                        className="action_btn"
                        onClick={() => setShowSendModal(true)}
                      >
                        <FaPaperPlane /> Send ETH
                      </Button>
                      <Button
                        variant="outline-primary"
                        className="action_btn"
                        onClick={() => setShowHistoryModal(true)}
                      >
                        <FaHistory /> History
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>

              <Col lg={4} md={6}>
                <Card className="wallet_card actions_card">
                  <Card.Body>
                    <h5>Quick Actions</h5>
                    <div className="quick_actions">
                      <Button
                        variant="outline-success"
                        className="action_btn"
                        onClick={() => setShowHistoryModal(true)}
                      >
                        <FaDownload /> Receive
                      </Button>
                      <Button
                        variant="outline-info"
                        className="action_btn"
                        onClick={() => fetchGasPrices()}
                        disabled={gasLoading}
                      >
                        {gasLoading ? <Spinner size="sm" /> : "Update Gas"}
                      </Button>
                    </div>
                    
                    {Object.keys(gasPrices).length > 0 && (
                      <div className="gas_prices">
                        <h6>Gas Prices (Gwei)</h6>
                        <div className="gas_price_item">
                          <span>Slow:</span>
                          <Badge bg="success">{gasPrices.slow}</Badge>
                        </div>
                        <div className="gas_price_item">
                          <span>Standard:</span>
                          <Badge bg="warning">{gasPrices.standard}</Badge>
                        </div>
                        <div className="gas_price_item">
                          <span>Fast:</span>
                          <Badge bg="danger">{gasPrices.fast}</Badge>
                        </div>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>

              <Col lg={4} md={12}>
                <Card className="wallet_card transactions_card">
                  <Card.Body>
                    <h5>Recent Transactions</h5>
                    {transactions.length > 0 ? (
                      <div className="recent_transactions">
                        {transactions.slice(0, 3).map((tx, index) => (
                          <div key={index} className="transaction_item">
                            <div className="tx_info">
                              <div className="tx_type">
                                {tx.type === 'send' ? 'Sent' : 'Received'}
                              </div>
                              <div className="tx_amount">
                                {tx.type === 'send' ? '-' : '+'}{tx.value} ETH
                              </div>
                            </div>
                            <div className="tx_status">
                              {getStatusBadge(tx.status)}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">No transactions yet</p>
                    )}
                    
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => setShowHistoryModal(true)}
                      className="view_all_btn"
                    >
                      View All Transactions
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </Container>
      </div>

      <Modal show={showSendModal} onHide={() => setShowSendModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <FaPaperPlane /> Send ETH
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSendTransaction}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Recipient Address</Form.Label>
              <Form.Control
                type="text"
                placeholder="0x..."
                value={sendForm.toAddress}
                onChange={(e) => setSendForm({...sendForm, toAddress: e.target.value})}
                required
              />
              <Form.Text className="text-muted">
                Enter the Ethereum address you want to send ETH to
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Amount (ETH)</Form.Label>
              <Form.Control
                type="number"
                step="0.000001"
                placeholder="0.0"
                value={sendForm.amount}
                onChange={(e) => setSendForm({...sendForm, amount: e.target.value})}
                required
              />
              <Form.Text className="text-muted">
                Available balance: {wallet?.balance || '0'} ETH
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Gas Price</Form.Label>
              <Form.Select
                value={sendForm.gasPrice}
                onChange={(e) => setSendForm({...sendForm, gasPrice: e.target.value})}
              >
                <option value="slow">Slow ({gasPrices.slow || '...'} Gwei)</option>
                <option value="standard">Standard ({gasPrices.standard || '...'} Gwei)</option>
                <option value="fast">Fast ({gasPrices.fast || '...'} Gwei)</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowSendModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={sending}>
              {sending ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Sending...
                </>
              ) : (
                'Send Transaction'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={showHistoryModal} onHide={() => setShowHistoryModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            <FaHistory /> Transaction History
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {historyLoading ? (
            <div className="text-center">
              <Spinner animation="border" />
              <p>Loading transactions...</p>
            </div>
          ) : (
            <div className="transaction_history">
              {transactions.length > 0 ? (
                transactions.map((tx, index) => (
                  <Card key={index} className="transaction_card mb-3">
                    <Card.Body>
                      <Row>
                        <Col md={3}>
                          <div className="tx_type_badge">
                            {tx.type === 'send' ? (
                              <Badge bg="danger">Sent</Badge>
                            ) : (
                              <Badge bg="success">Received</Badge>
                            )}
                          </div>
                          <div className="tx_amount">
                            {tx.type === 'send' ? '-' : '+'}{tx.value} ETH
                          </div>
                        </Col>
                        <Col md={6}>
                          <div className="tx_addresses">
                            <div className="tx_from">
                              <small>From: {formatAddress(tx.from)}</small>
                            </div>
                            <div className="tx_to">
                              <small>To: {formatAddress(tx.to)}</small>
                            </div>
                          </div>
                          <div className="tx_hash">
                            <small>Hash: {formatAddress(tx.hash)}</small>
                            <Button
                              variant="link"
                              size="sm"
                              onClick={() => copyToClipboard(tx.hash, "hash")}
                            >
                              {copied === "hash" ? "Copied!" : <FaCopy />}
                            </Button>
                          </div>
                        </Col>
                        <Col md={3}>
                          <div className="tx_status">
                            {getStatusBadge(tx.status)}
                          </div>
                          <div className="tx_timestamp">
                            <small>{new Date(tx.timestamp).toLocaleDateString()}</small>
                          </div>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                ))
              ) : (
                <div className="text-center text-muted">
                  <p>No transactions found</p>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
      </Modal>

      <Footer />
    </div>
  );
}

export default Wallet;
