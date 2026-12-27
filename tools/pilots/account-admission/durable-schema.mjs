// Local SQLite proof only. Never pointed at a hosted database or imported by api/.
export const schema=`
 create table if not exists pilot_lease(account text primary key,world text not null,seat int not null,
   nonce text not null,until_ms integer not null,unique(world,seat));
 create table if not exists pilot_revoked(nonce text primary key,until_ms integer not null);
 create table if not exists pilot_assets(account text primary key,revision integer not null,state text not null);
 create table if not exists pilot_estate(world text not null,account text not null,revision integer not null,state text not null,
   primary key(world,account));
 create table if not exists pilot_resources(world text primary key,state text not null);
 create table if not exists pilot_claim(world text not null,account text not null,site text not null,generation integer not null,
   receipt text not null,primary key(world,account,site,generation));
`
export function transaction(db,run){
 db.exec('BEGIN IMMEDIATE')
 try{const result=run();db.exec('COMMIT');return result}
 catch(error){db.exec('ROLLBACK');throw error}
}
