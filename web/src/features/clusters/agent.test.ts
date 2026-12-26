import { agentCommands, shellQuote } from './agent'

test('shellQuote leaves safe values alone and quotes the rest', () => {
  expect(shellQuote('k12r.example.com:7443')).toBe('k12r.example.com:7443')
  expect(shellQuote("it's")).toBe(`'it'\\''s'`)
})

test('agentCommands installs the agent chart of the manager version', () => {
  const out = agentCommands({ cluster: 'dev', token: 'tok en', tunnelAddress: 'k12r.example.com:7443', caCert: 'PEM', version: '0.5.1' })
  expect(out).toBe(
    [
      'helm upgrade --install k12r-agent oci://registry-1.docker.io/lbernardo12/k12r-agent --version 0.5.1 \\',
      '  --namespace k12r-system --create-namespace \\',
      '  --set cluster=dev \\',
      '  --set managerAddress=k12r.example.com:7443 \\',
      "  --set token='tok en' \\",
      '  --set-file caCert=k12r-ca.crt',
    ].join('\n'),
  )
})

test('agentCommands leaves the chart version to Helm for a local build or an old manager', () => {
  const base = { cluster: 'dev', token: 't', tunnelAddress: 'k12r.example.com:7443', caCert: 'PEM' }
  for (const version of [undefined, '', 'dev']) {
    const first = agentCommands({ ...base, version }).split('\n')[0]
    expect(first).toBe('helm upgrade --install k12r-agent oci://registry-1.docker.io/lbernardo12/k12r-agent \\')
  }
})
