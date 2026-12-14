import { useState } from 'react'
import { Button, Card } from './ui'

export default function Chat({ messages, me, onSend }) {
  const [text, setText] = useState('')
  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }
  return (
    <Card className="flex flex-col gap-2">
      <h2 className="font-bold">Chat</h2>
      {!messages.length && <p className="text-sm text-muted">No messages yet.</p>}
      {messages.map((m) => (
        <p key={m.at} className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.from === me ? 'self-end bg-brand text-white' : 'self-start bg-field'}`}>{m.text}</p>
      ))}
      <form onSubmit={submit} className="flex gap-2">
        <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} className="min-h-11 min-w-0 flex-1 rounded-full bg-field px-4" placeholder="Write a message" />
        <Button type="submit" variant="secondary">Send</Button>
      </form>
    </Card>
  )
}
