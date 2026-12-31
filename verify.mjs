import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const expected = ['linux/amd64', 'linux/arm64'];
const services = ['sandbox', 'server'];

if (process.argv[2] === 'plan') {
  const { target } = json('out/plan.json');
  for (const name of services) {
    assert.equal(target[name].dockerfile, `apps/${name}/Dockerfile`);
    assert.deepEqual(target[name].platforms?.slice().sort(), expected, name);
    console.log('PLAN', name, target[name].platforms);
  }
} else {
  for (const name of services) {
    const root = `out/${name}`;
    const platforms = new Set();
    function blob({ digest }) {
      assert.match(digest, /^sha256:[a-f0-9]{64}$/);
      return json(`${root}/blobs/sha256/${digest.slice(7)}`);
    }
    function visit(index) {
      for (const entry of index.manifests) {
        if (entry.annotations?.['vnd.docker.reference.type'] === 'attestation-manifest') continue;
        const manifest = blob(entry);
        if (manifest.manifests) {
          visit(manifest);
          continue;
        }
        const config = blob(manifest.config);
        const platform = `${config.os}/${config.architecture}`;
        if (entry.platform) {
          assert.equal(platform, `${entry.platform.os}/${entry.platform.architecture}`, name);
        }
        assert.ok(manifest.layers?.length, `${name} ${platform} has no layers`);
        platforms.add(platform);
        console.log('IMAGE', name, platform, entry.digest);
      }
    }
    visit(json(`${root}/index.json`));
    assert.deepEqual([...platforms].sort(), expected, `${name} requires amd64 and arm64`);
  }
  console.log('PASS: sandbox and server both contain linux/amd64 and linux/arm64');
}
