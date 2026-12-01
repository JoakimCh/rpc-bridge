# RPC Bridge

Transport-independent remote procedure calls and remote events for JavaScript. Bring your own transport: WebSocket, worker messages or another bidirectional channel that can carry strings or binary packets.

## Minimal in-process example

```js
import {RPCBridge} from './rpc-bridge.js'

const a = new RPCBridge()
const b = new RPCBridge()
a.onSend = data => b.handlePacket(data)
b.onSend = data => a.handlePacket(data)
a.isOpen = b.isOpen = true
b.bind('add', (x, y) => x + y)
console.log(await a.call('add', 2, 3))
```

For a real transport, forward received messages to handlePacket and update isOpen when connecting or disconnecting. Initialize the existing EventEmitter submodule with `git submodule update --init` before running directly from a clone.

## Features

- Command binding with bind, unbind and bindInstance.
- Promise-based remote calls, remote events and a proxy interface.
- Replaceable serializer/deserializer (JSON by default).
- Pending-call rejection on connection closure.
- Prefixed instance method names in the release-preparation branch.

Use localEmit for local events; emit sends events to the remote endpoint. The transport is responsible for framing, authentication, confidentiality and authorization. Bind only explicitly intended methods for untrusted peers. JSON does not preserve every JavaScript type or Error object.

## Status

Experimental 0.x. The release-preparation branch preserves the existing Git submodule import while recovering the local prefix feature. Scoped npm package metadata is intentionally not changed pending a distribution compatibility decision. Calls reject if serialization or transport fails. Await `emit` when the caller needs to handle a send failure. Run `node --test rpc-bridge.test.js` after initializing the submodule. Do not expose an untrusted peer to unrestricted method binding.

MIT license; see repository license.
