
/* Canonical game data remains v1. A separate rolling backup and manual snapshot
   protect against malformed data, storage denial and accidental replacement. */
export const SAVE_KEY='blackwater404-save-v1',BACKUP_KEY='blackwater404-backup-v1',SNAPSHOT_KEY='blackwater404-snapshot-v1',MAX_SAVE_BYTES=262144;
export function decodeSave(raw,validate){if(typeof raw!=='string'||raw.length>MAX_SAVE_BYTES)return null;try{return validate(raw)||null;}catch{return null;}}
function read(storage,key){try{return storage.getItem(key);}catch{return null;}}
export function saveStatus(storage,validate){const primary=decodeSave(read(storage,SAVE_KEY),validate),backup=decodeSave(read(storage,BACKUP_KEY),validate),snapshot=decodeSave(read(storage,SNAPSHOT_KEY),validate);return {primary,backup,snapshot,recovered:!primary&&!!(backup||snapshot)};}
export function readSave(storage,validate){return decodeSave(read(storage,SAVE_KEY),validate)||decodeSave(read(storage,BACKUP_KEY),validate)||decodeSave(read(storage,SNAPSHOT_KEY),validate);}
export function writeSave(storage,state,validate,{snapshot=false}={}){
 try{const raw=JSON.stringify(state);if(!decodeSave(raw,validate))return false;
 const previous=read(storage,SAVE_KEY);
 if(previous===raw&&!snapshot)return true;
 if(snapshot)storage.setItem(SNAPSHOT_KEY,raw);
 if(previous!==raw&&decodeSave(previous,validate))storage.setItem(BACKUP_KEY,previous);
 storage.setItem(SAVE_KEY,raw);return true;}catch{return false;}
}
export function restoreSave(storage,raw,validate){const state=decodeSave(raw,validate);if(!state)return null;return writeSave(storage,state,validate)?state:null;}
export function portableSave(state,validate){const raw=JSON.stringify(state);return decodeSave(raw,validate)?raw:null;}
export function readSlot(storage,key){return [BACKUP_KEY,SNAPSHOT_KEY].includes(key)?read(storage,key):null;}
