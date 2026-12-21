1. oas_linkelement (table1)

linkcode
operation
status
seqno
cmpcode  -- TV3LIVE(need to ask), channel.fullchannelname
code -- Code 
elmlevel
name  -- Name
sname  -- CustomName
cur  -- dont know
accounttype
statpay
matchable
summary
split
settle  -- 00.60501.HG0039
paper
elec
subanal
keepturn
custsuppacc
enablepay
medcode
transferred

2. oas_linkaddrlist (table2)

linkcode
seqno
cmpcode  -- TV3LIVE
elmcode
elmlevel
lstseqno
tag
defaddr
name
add1  -- AddressInfo.Address1.Address
add2  -- AddressInfo.Address2.Address
add4  not available 
add6  not available 
postcode   -- AddressInfo.Address1.PostalCode
country   -- AddressInfo.Address1.Country.Description
transferred

3. oas_linkgrplist (table3)

linkcode
seqno  --incremental ( goes to all tables)
cmpcode  -- TV3LIVE
elmcode
elmlevel
lstseqno
grpcode
transferred

4. oas_linkmedialist (table4)

linkcode
seqno
cmpcode -- TV3LIVE
elmcode
elmlevel
lstseqno
medcode
transferred


---------------------------------------------------------------------------------------------------------------------
- 24 NON-fixed columns above there
- jisme clarity nahee hai uss column mai null mark karna hai hardcoded


- saveEntity api
- getEntityWithSearch