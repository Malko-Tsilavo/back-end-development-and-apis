import express from 'express'
import { getAccounts, saveAccounts } from './db.js'

const app = express()
const PORT = 9000

app.get('/', (req, res) => {
  res.send('Tiny Bank API (Express 5) running...')
})

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    timestamp: new Date().toISOString()
  })
})

app.post('/transfer', async (req, res, next) => {
  const { fromId, toId, amount } = req.body

    if (!fromId || !toId || !amount) {
      const err = new Error('Missing required fields: fromId, toId, amount')
      err.status = 400
      throw err
    }

    if (amount <= 0) {
      const err = new Error('Transfer amount must be positive')
      err.status = 400
      throw err
    }

    const accounts = await getAccounts()
    const sender = accounts.find(a => a.id === fromId)

    if (!sender) {
      const err = new Error('Sender account not found')
      err.status = 404
      throw err
    }

    if (sender.balance < amount) {
      const err = new Error('Insufficient funds')
      err.status = 409
      throw err
    }

    const recipient = accounts.find(a => a.id === toId)
    if (!recipient) {
      const err = new Error('Recipient account not found')
      err.status = 404
      throw err
    }

    sender.balance -= amount
    recipient.balance += amount

    await saveAccounts(accounts)

    res.json({
      message: 'Transfer successful',
      senderName: sender.owner,
      recipientName: recipient.owner,
      amountTransferred: amount,
      senderNewBalance: sender.balance,
      recipientNewBalance: recipient.balance
    })

})


// After (Express 5 style)
app.get("/accounts", async (req, res) => {
  const accounts = await getAccounts();
  res.json(accounts);
});

app.get("/accounts/:id", async (req, res) => {
  const accounts = await getAccounts();
  const account = accounts.find((a) => a.id === parseInt(req.params.id));

  if (!account) {
    const err = new Error("Account not found");
    err.status = 404;
    throw err;
  }

  res.json(account);
});

const server = app.listen(PORT, () => {
  console.log(`Tiny Bank API running on http://localhost:${PORT}...`)
})

app.use(express.json())

app.use((err, req, res, next) => {})

app.use((err, req, res, next) => {
  console.error('Error:', err.message)
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  })
})

// Handle SIGTERM signal (sent by the operating system or process manager to request server termination).
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Closing server...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

// Handle SIGINT signal (usually triggered when the user presses Ctrl + C in the terminal).
process.on("SIGINT", () => {
  console.log("SIGINT received. Closing server...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

/*
app.get("/broken", (req, res, next) => {
  const err = new Error("Whoops! Something went wrong on the server");
  next(err);
});
*/
app.set('json spaces', 2)
