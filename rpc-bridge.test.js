import assert from 'node:assert/strict'
import {test} from 'node:test'
import {RPCBridge} from './rpc-bridge.js'

test('delivers prefixed methods and asynchronous serialization', async () => {
  const client = new RPCBridge({serializer: async packet => JSON.stringify(packet)})
  const peer = new RPCBridge()
  client.onSend = peer.handlePacket
  peer.onSend = client.handlePacket
  client.isOpen = peer.isOpen = true

  class Counter {
    constructor(value) { this.value = value }
    add(step) { return this.value + step }
  }

  peer.bindInstance(new Counter(4), {prefix: 'counter.'})
  assert.equal(await client.call('counter.add', 3), 7)
})

test('rejects calls on serializer or transport failures', async () => {
  const bridge = new RPCBridge()
  bridge.isOpen = true
  bridge.serializer = async () => { throw new Error('encoding failed') }
  await assert.rejects(bridge.call('test'), /encoding failed/)

  bridge.serializer = JSON.stringify
  bridge.onSend = async () => { throw new Error('transport failed') }
  await assert.rejects(bridge.call('test'), /transport failed/)
  await assert.rejects(bridge.emit('event'), /transport failed/)
})

test('does not send after disconnection during serialization', async () => {
  const bridge = new RPCBridge()
  let finishEncoding
  bridge.serializer = () => new Promise(resolve => { finishEncoding = resolve })
  bridge.onSend = () => assert.fail('Packet was sent after disconnection')
  bridge.isOpen = true
  const sent = bridge.emit('event')
  bridge.isOpen = false
  finishEncoding('{}')
  await assert.rejects(sent, /closed during serialization/)
})
