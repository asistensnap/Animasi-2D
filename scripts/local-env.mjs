import fs from 'node:fs'
import path from 'node:path'
import {root} from './common.mjs'
const tmp=path.join(root,'.runtime','tmp')
fs.mkdirSync(tmp,{recursive:true})
Object.assign(process.env,{TMP:tmp,TEMP:tmp,TMPDIR:tmp,npm_config_cache:path.join(root,'.runtime','npm'),npm_config_update_notifier:'false'})
