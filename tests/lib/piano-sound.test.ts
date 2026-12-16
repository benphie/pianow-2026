import { afterEach, describe, expect, it } from 'vitest'

// A stand-in for the browser's audio output that records what is wired to what
class FakeNode {
  connections: FakeNode[] = []
  gain = { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }
  frequency = { value: 0 }
  type = ''
  connect(node: FakeNode) {
    this.connections.push(node)
    return node
  }
  start() {}
  stop() {}
}
class FakeAudioContext {
  currentTime = 0
  state = 'running'
  destination = new FakeNode()
  nodes: FakeNode[] = []
  createGain() {
    const node = new FakeNode()
    this.nodes.push(node)
    return node
  }
  createOscillator() {
    return this.createGain()
  }
}

afterEach(() => {
  delete (globalThis as { window?: unknown }).window
})

describe('playing a note', () => {
  it('can send the note to a chosen output, so a whole demo can be silenced at once', async () => {
    ;(globalThis as { window?: unknown }).window = { AudioContext: FakeAudioContext }
    const { getAudioContext, playNote } = await import('@/lib/piano')
    const context = getAudioContext() as unknown as FakeAudioContext
    const demoOutput = new FakeNode()

    playNote(440, { output: demoOutput as unknown as AudioNode })

    const wiredTo = context.nodes.flatMap(node => node.connections)
    expect(wiredTo).toContain(demoOutput)
    expect(wiredTo).not.toContain(context.destination)
  })
})
