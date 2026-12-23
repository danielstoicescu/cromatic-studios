/* r630 · Winter mode, idea 3: a tree left lit for someone. Once the tree is lit (by the visitor, in this visit) a quiet
   button on the snow asks for a first name and makes a link: /ro/?mod=skywinter#pentru=Ana (/?mod=skywinter#for=Ana in
   English). Whoever opens it finds the tree lit and their name where the headline has "the brand experiences".
   Privacy: the name travels only in the fragment, the part of an address a browser never sends to a server. The head of the
   page (render.mjs) takes it out of the address before anything else runs, so analytics never sees it either; it stays in
   this tab (sessionStorage) so a reload, a project and back, or the other language keep it.
   A link is untrusted: Latin letters, one space or hyphen between them, 14 at most, a list of words that are not names, and
   it is only ever written as text. Anything else and the page is simply the page.
   No <dialog> in the browser: no button. Reduced motion: the same, without the fade. */
(function () {
  "use strict";
  var D = document, H = D.documentElement, W = window;
  if (!H.classList.contains("mods-ok")) return;
  var ro = /^ro/i.test(H.lang || ""), KEY = "cz-for", MAX = 14, was = null, btn = null, dlg = null, note = null, tm = 0, lit0 = false, mem = "";
  var X = ro ? {
    from: "Un prieten ți-a lăsat bradul aprins.", who: "Numele l-a scris prietenul, nu studioul.", ask: "Lasă-l aprins\npentru cineva", too: "Lasă-l și tu aprins\npentru cineva",
    h: "Pentru cine lași bradul aprins?", label: "Prenumele", see: "Așa i se deschide pagina:", line: "Suntem aici pentru", ph: "Ana",
    share: "Trimite linkul", copy: "Copiază linkul", done: "Link copiat. Acum trimite-l cui trebuie.", hand: "Copiază-l de aici:", priv: "Numele stă doar în link. Nu ajunge la noi.", close: "Închide",
    e0: "Scrie un prenume.", e1: "Doar litere, un spațiu sau o cratimă.", e2: "Cel mult 14 litere.", e3: "Cu numele ăsta nu merge. Încearcă altul.", text: "I left the tree lit for you." /* r655: what leaves the page is English, like its card */
  } : {
    from: "A friend left the tree lit for you.", who: "Your name was written by them, not by the studio.", ask: "Leave it lit\nfor someone", too: "Leave it lit\nfor someone too",
    h: "Who are you leaving the tree lit for?", label: "First name", see: "This is how the page opens for them:", line: "We’re here for", ph: "Ana",
    share: "Send the link", copy: "Copy the link", done: "Link copied. Now send it to them.", hand: "Copy it from here:", priv: "The name stays in the link. It never reaches us.", close: "Close",
    e0: "Write a first name.", e1: "Only letters, a space or a hyphen.", e2: "14 letters at most.", e3: "That one doesn’t work. Try another name.", text: "I left the tree lit for you."
  };
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }

  /* ── is it a name ── */
  /* the words that are not names, as hashes (FNV-1a), so none of them is written here: SUB anywhere in it, ALL as a whole word */
  var SUB = " 1ry26ve j0hxz7 ykn8e7 19mj789 1ogqgnx 15fvo3p 14fkbtf 1fhzz46 1ob5fz3 1akm78h 14oshhs fee1dy oa70vd 1o3wg8m 157bpup 16dnyit yvi33c 1snrtdf 8tzc1s dn85c5 1dx1jgv 1ct34oz 1g4yd0n 17ztowd 1qgiefl ilbyot jcpve1 rt4tde 91c8js 10kqywf 92ingu v7vpmr ipr8bf 1poljm 1afm2y0 10abylo kuf5rz sriyfs zu4uem 18pq7ke 18xz4u6 1n1qsp5 61ynfk 1nhzbne tzl4t2 1f4iqht 130lrvv 1enx496 1q5twaw 1d2xigb 1q2sa97 1c9qzi9 v4hmwt 1q9wqpb 1fa2epe cz759k 4351gs hqz34d 1yccige 8pzjz8 1x0u1lm 1lxcvaw wtc95d 1eg1p83 4m1xd1 1ts7knv l4oiq 1ni55q dfjncp 13u4656 1fhrpsv 1ihhxdj urhuj9 1fidamf 17mefla 11sc0kf 1p0r81f 1917fqu 15zcybi 19wehmq 1txwdob 1dbdx6k 12um1oh 9aja2l yscpjy 15uz6q0 7tl9le 1o8y8wm 1dn8pu7 ", ALL = " 1c8m2wt 1c9yn3z 1aphvlf 1liyc50 o3bj36 u74m7v pqb3iw 1rnutik ngd4e0 14h9oi0 1m24kth zk9ty6 1yawuzt 19o6l49 1npkzk5 gngj42 1esczzy vy81mf 19v7bqx 1tuoqs8 1bq7o9k 1mb5nmv 1aa0xqj 1g4wmwe z4446r 1q5twaw 1fcbu2d 1m768du vm7u20 1ddoja5 6ichpm yy78ri 11sx6ip 5kl94a 1p1uv49 1wfnhou 1x6y0cl 10yzs8e 1v7p2w2 1uixnp3 u1wi4w ysn4c2 qgxj9a 1roh10m 1gzjdas gj5v26 1uj6x71 sxd1u7 1o1es41 1egnzfr 1ghghfx 1iodgnt gifeyj tg06pa 9y1fov 19dmk05 ukn0k z0c43p xwdpbt u8no4c kyi3vl l29cmp 1okesgd 1nggdoh 1y0is6t v4nemc ybtvwg 15ei5s8 16igkk4 14uiyea 1sivzcv 1wypmgf 1cilols 1tie12a 1ig06im 1y2o18b i287g 1w4rrqi 13hykkf ly18r1 im60fd elxmhd vwysgf d4is0c 8ico0s lej6io 2ueceh 1gzs6b1 y214pr 1eqiusa 196qswu rod0o9 1cim18i 89jlbz 9xh7ht dgj2n1 ccknv5 9komxf 1yhjq87 1kakzul ag8vnj 16kbepl g5tpip 1klf8tg 1pph5nk ue5o5k ftoa6g f9p2si 1ibjgwo r9p4wz 1czdsdd ly0h5g 1k6umby eweeao la67ji 1qxjizx 16aseas 1x6isv7 kwxwce hzccdx 20hrli 11t585 1ugsu6b 1gdj1mu 1d01r6k 1he70xz 1buez2j 1ateww9 1wu8xk wofcpd 801yu8 13navf3 sftu72 1md4g7 w6ijrc 1p2zsfx tu3al0 eegyoj ouby9s 1d2xigb 1nhzbne 1g2itn yuoq1f 1xs52la yawmle mvz8ui 1yorp3o 1kbr24n zp7iy2 1ck26pf 17o4o25 ily76g 4y2wc6 1nz47h3 1dmkg0e 5dtwyh 1wlwoor 1oitj7p lj89z8 1u2ll35 kr75p3 bxyltm 1qqqcrh 1pmrxzl 1iidcxy 93l32 ebvli9 5x8dzs 8s3jmt 798pnv 18rk3da c3yryh d7x6qd 1ajisfu 8sgqbu vxj8gj a5137y 13p83vr 2q0xw1 19dlut8 y5g20b z9egs7 x38tf0 n5tafc 19695nv 1l66nja 1ci4dzj 1mlax7d vfmipw 16ycc43 182aqvz ybxmys 1elcjkw rm6h18 10jdsun oab8pk z49j6k 1rz6tnx sq4vt4 b449ij su26q9 1r7ud9f wr92pq 1q3vyhj 170fjs1 1yfax8 1tfr6t7 1ujpll3 ydu324 172a28o s765i7 eb8kjm xqy7dn dj7g9h ljo4ps uf2z1z tb4ka3 kr9x7k 1ueeryc rk0ycc 3jy033 1ctujn6 82rrf 1byroyt 1jukh0w 5rutmv 4nweuz mittio 19bw07o y7aqtg g6x3h3 17bzhga havi8z xms7rx 3t68yw dz09xb cv1v5f 77y1h4 xqfjmk 2vxfkr 1mk6yd2 qe345p 1lg8jl6 g457hu 1ne0bzn 1pw26oq vx0k6d u5i64f 1ph3aq2 c0igux 1oh36ds js7ca5 1h2311v f47yly e8faep fcdp6l 13zovbm 1kwtupu u8buvy 1xz5u1h hzwxh0 1unalpt h4rv6v 35pxe2 15ylm5 206u9 1rqlriu 134tafi 1yq1hcw 12dm0vf 7gmat0 1c5x8js 13ja3x5 30snpg 10emns7 9p2jnp 1qiscz6 1541801 1skjcl4 zk964l 1twjo97 c24omm 1402t85 1irm8be 1b45dka n3vzc5 1s2ywbo 1qdx0s7 1t6xb3k 1xvywic 10i1y1x 1pv22rw 1or3o00 20iub7 1uc7apl hf4btz rlolmy yv67a1 spn0eu 18l4wjy 5v6h2n o9tdba 1w1j5kx z3omxv 1ilfv6m 1eyxjv9 1lxb3ia 14qiiei 1jbvqbv hdanhp 1bdwlif 1ezwmgz 5mefy 1dvy7p3 aesvi9 1ckm17w 1h7tg0r 1ibrusn 1rlt7h8 jc3vco 4m4sav pq4i22 1wt02pl qu2wty 7hwxm6 1fgfa6n ni7oia me99qe au23fl 3buxdv 18wsdwi 1o90h8x 15kx5ku 1xxgbbq 17b76rb 1b4p7ga 1a0qsoe 193wxx5 1f98j6j p5o8ew 1byh943 9cd9ku 1auiuc7 jlly8x il8158 1np2sgo 1rvklsc 13igo5b 10mfazm 1928q0r zue6ph 1o16w5c 15qdhp3 14mf2x7 zgkklc xur9t0 roc2wt 1oe63ek y470pb 1l2av2w wp2r18 nta6ct 1qm2wyc tirxgr 1np9le9 1l84c6s 126h887 c7srre uescsz k6s4h9 337irc zykeof yulzwj ibebk8 pzr7xo 3psbt1 1hqsyis 16mv9sn 1iurdao 1e4zd4k 1u38ix1 1fiw4z0 1eexq74 1nu0dcj ow9tll xcr0a0 yxbk9f qzh6q6 16p0fon jkh1e9 1edqigs 1158dt7 1296sl3 lemu98 kgh7t4 96l1vj 133ucj7 co47al sdf74c 1824ji7 xx78zs 16q47u4 yzxdq5 ulc0o4 thdlw8 10lv9iz gdgpi9 rp0x75 16lb6qw avhzbn 111j4vg bnj3ls 1w5tsdt 15hcrz0 w16qjz p94rv1 1ssvcvl hzuh54 gaak8j cg2f9o h2boio 1nncs0h frxnlc gvw2d8 ivjkun nrfkkt 23nzp1 2fvsic 1xswtch 1ksxtz 1vinl62 4bkt8t 37megx tkg52 wgmw8e 63vf3l 1ypwrrc 9fqnf9 13wzgb a2dv8e 3vyljt 4zx0bp xcaf62 tgpm8q g0joti 1ti3259 ns8k8q 21deaq 13bozc3 i8gida jcex56 1b0g9hx 9efoof sdzep5 mbix1c ra0zx9 wkpe3n 178jz0m ulw88x vpun0t 11gy2n6 dbaocy csgbrf vz0n9i 5xr6nx 13qpioq di5ksi yfrl4z y6xgta zavvl6 1nr8y9h 4iiahb t8n0pm 6qet6x nd5cv4 5mgef1 xmbtxf blhj8m 8ybmqp a2a1il 1n3ddz6 1gpcak2 12peyo1 kko8o x5mwsl 1wkzwr pvc4q6 10hi549 11lgjw5 tn2pcq 1oxf19m 939hf7 1c63wmm guycuf 14r5ywh ugnhjw bb6ayz cf4pqv 1pkco98 je6w8 1edhspy 17np4gt 1m56o56 1f83ile 1fnl7n 1glem9q 1hpd11m xx653p 1789hbj 191qn4j 13xm7pq 1gtfijr wim2dt xba8u4 1b9ngob 1cdlvg7 zvoulo b3hog8 163ukmk tlsw9r 1bnmmi0 s9sklo qr3xi5 18bre6c 177szeg 1r1n4t7 7fw4ht 8u0yyt 12k1q84 edt0u9 11s0lxz 1pqjptm b1xsil 9xzdqp 1o6oxty 1e1op32 1885xhp 14597ak 10gh22h 1c48k0f f26h02 16093xx 14wap61 6fjzv2 18zfrnq yb0zvh 164gkkc w0acz3 12slc8o ul63b0 j7eoi5 18cde44 178ezc8 14cfdzf 1q43p0x 1d8e4hk 19ss96r 1i4egke 18otuev 1sdkxmp 1hu1ylo 1c0p2qj 1d4nhif mitwpo uxi9fc 1b1ik0y va2cb5 d833qg ylxkmt en7dej 9mtrwe t25ird u63xj9 aozxt6 lbosmy 718arm 1mqrto1 3pd2fy 1wf7nqu 1ai82vr 9954be 856pji w44yjd 1q5nxyz 1c4q4a2 o1vxq1 1d8oj1y xrumzy 12yt89b 19wtaqa 18suvye y7w6n5 1ww2iwz 7qvsyp 1xu2uu0 273r39 4z4iz xli8r2 5iyzex 6mxe6t 11gpf7e 1pmtc7e 1v987c2 1qc33td 9nkgdk 1tnyc51 b2mifv 17d8ipq 1o46a9l 1p84p1h 197lkiy 1qrk9q2 8nvd80 1yx6kkb n5gkxi 1tdeiov ohgwll 1vwvi7o 1wp9r0j 1xt85sf j0en1w 7efx1s 1me0ar1 koznm4 1embfbt snz0bz 111yisy 1k63h79 1j252fd 17lad4e 1n9r36u 39pyrx 1d98bzg 1uj55bt 1l87opb 1mqiy36 juior2 hmo6rq 19e2ppn kf53s6 1cpxy1b lu9dg9 xcagas 1765w5v 18a4axr f3ip8k 1ninv1c 18mxjb8 1c4py8n 4ut0pm 1d8od0j 1u6nlel 18wsgbs 19wt4ov 18supwz 3efpvc 3sxp0c 1oipdsy 1alolxt 1l6u5ha 1ka4g0m 1vobeev 1qqm7cq 1pmnsku ve9o55 can7iz n23gq1 1mg45xc 1a2e6j 1u7t1ck b2dluw 1295l89 1oo0zh4 1prze90 19wzmbr ffpu1x q5qq53 akaag1 1x5r7nw thlygr ulkd8n 1qu8q64 138hx08 1vbfwp0 7rjkd3 1kox6hm 8vhz4z 1azpwt9 14o6dbc 5jmqtb 4foc1f 1rpp794 1ylfnz0 17flqhx xeghk4 wmfd9z 13lqc7u 19nik1p 18jk59t 1g2izs6 k7el7i 1pul5ta 1cs48cl 1ufs8qs 1ibwa81 1tnr4gn 1nnfyka 1f011wd 1dw2n4h 1ki5l6u 14947jy 16y4ecs v3jj8f 1ryjhs2 10nbl3v 1r6idhx 1cnlcps xbgcs7 w7hy0b ezch7k thvbus 1rb3d6t 7jhyf8 1epintj 8ngd74 1m7kjjo 1pp5jet 5bl4vg 47mq3k 1rtyyqb ki91p5 12325ee 1mkkuct 5gm5qk 1esvyxl dfligf 1ixmd4i 1kco0t1 1j8pm15 1u2zz8u dtrlt2 nlm22d 1031nro k9qtqp z7yt3b 8q9jl6 ptivm5 opkgu9 rqaxbq 18pcwmm 1ct9wra vebugd 1aj1nf0 nmmz15 1ii104v 1l6k8j6 t6f0wl s2gm4p 1d0m44u 8d8qxy 1qcxgbu m54abd 1rgvv3q vv5772 1s2e66n 1n12806 1s6lso1 fxttdv 1npsqhe kg4tr5 1t9kscu cge1fq 19yz89z 17susyx 1pmhayz 1q0p8fc qrcqoj rjduyo 1vj4ult 14ue227 omfu31 z9ww77 137jc2m c999n9 16jekea 20u86i 1m7n423 10zmiiu pooazx 16k51d3 1l6o640 337paz 1k2prc4 1u2ao60 g4uund 1nekzns gr0muv 1l5lnyt 1qwvyeb 16ayy2d l9luln cmvkzr 183ur2m ahe9id jhmo84 g16bdt ipljxz 18jqra2 cpb325 blcoa9 12knx0m wuvqji uljcpl 2st0ls 7sdjuj 1oultw 1yrgipk chhzex 50pu5k 64o8xg 1h3ml3 1i6zxit aic2gn 1gr3diy bmah8j 171w3ul 1epd1qg 8af8wv 76gu4z uimra0 1w1k58 c4dyk3 8yhv3i 16szqdh 3ept82 1e8rbay 1sfqm8r 6ql1jq 7ujgbm pdmj7h 1khp9tj fm1cdh 8sf0x0 1t7ijjr 9wdfow 1oikwk itqz1h 6ki7d8 5gjslc 1kt9b8z 15n6q7t bmfi1v gl9qwu fl8vn9 jx4z8i 5ctu6i 1a3mk4r edcxd2 fhbc4y afizbh ug6p1j 1w6hn2b h3psym 1hdv8r9 kfl1aa 175g7ai m476ff evszeu 1e3fkj1 6gp3qf 3cei30 qa35dr 1cxr9cy vtv797 1c5q52t 2ibcow shzyxj re1k5n 17wre9s 1bd1zxg q11fyd 71aio4 oh1g9j 858xg0 vz3bzo 143q41x 4tdp4c 3pfacg 130jj6b 1xxxobd 1nvibjf 1223ra5 n1zpa2 19mi5eq k1y0bn hi7nem im626i 1e6laol 1pujwfj 1itec8i 1juyu1h 1ir0f9l 1j8rcfi dpjkx2 100al11 1s9q3kk ut0sas tp2diw 1kadpsr wdcame 75l6k3 14v80vs 3ltpmf 1xlatw5 y4eq4m 1rcrg8o 1sgpv0k s6kov2 1xdlbgb cv01gp f2wv0h 1g6vtx1 1iwv3l7 r82179 1odcvan u6rwvs lnnty4 a7yse0 76hdzv tjs8yy 1o8jez7 a0mu1k s68uls 19w6n19 1cjbg7a 1en2kgi 1kj28ip 1a514rm 4d7jff 1pn020l 1emx85b o3a8ik 1ehf9u5 w2jwlm 1dycm3f 17uhns9 18yg2k5 thvndm xhapea 1ogtuuu pzj8k1 r3hnbx 1i6tdls 1g2h623 1togxpi 1ypbozy kxao2t 1iezf8k 13fdqya 1317utd 8e1coo boka1t 1lo0w7s 186xl2b u9i9tw 1qms6vr 1f8dyqx 1o16f35 a9yzq9 jgykx3 mtabn0 w8yajj 1c27q0y 1m7sh1p 1aod4b0 muw5r9 eqdjm8 1jxv83f ekd3me 1j06rs3 pzu5j2 150plpx 1muf92u 1g4m425 cmvxnt 1urs4w0 1wkd9hl wpikab yxfdu3 131kvlg 9dx0kn 127x37b 1k3so00 rzo8gm u7l20e ukce85 1vh39bn 1vjlh93 1wnjw0z 1wfebgw 1idylyn 165xh2s 1k0zkxa 1ag97b9 16yv18j ktintv 6g0lch 2g53hk 2g4gus 8zqy2v 19tsx9a xssauf 13xpmw0 1iz7n9 1jwbj1q tpk81x 1f6a7e7 1pk1joy 1ga8m63 1o6x6ff 9v229y c2yvtq 1dkkpsq 1atboi 1doppeb 11c6fhc 16hn6os cm9ml 1n0vedo xny30g 141oxyt xxxopf 1du3lnk 1vhn6s4 12skk47 1tagl0t 1foflk2 1ioyo1v 1jxtr6m 3ub6tz 1xjo7gt mqcmxm 10vkhcb 91hktu 3lr2s3 9624wu 621osn xt3rgj zpi87k csqaeb 1sge2ud jso5r6 1g9gb5t g39vs7 185g30c 1ebcps0 1ukd6e9 ykl0gm s3kpt ho3sly 1c8q1gx f95odi 1ypl8ol whtx6a 1tv7y3 1srt72w 1xs78on 1b5faxa 116krrp 1ox6lg2 1nwwrg9 12w9wya 1358wht a8r2c9 6kna88 161gpzq rkfry0 1kp0e4d 1omtffm 1yy32yq g85gvv c2cfdf ju1asn pe29ou jadlwb yr598b 13hbwkk 1nqmgs5 1utawii yg787f ws9m1l smpa0k 1flad1y 16sfr7j xn2pcq 1gelxah 3xro3y q6uq6d e2qalo 7ap5f8 1dgpxk3 4ne5xu ih0c37 j8d275 d8pmxi ov9t4v 1rbmp0k x1xmz0 1oc2uoy 1veatxl 1p4vk7i l7fh89 1or6am6 16i4ja1 4cw7z2 jwf71k y20ld aezi5r asl7el 3a2zwq 11b96le 10fkq9v 15vdto0 71nabr udw8t8 1gawbpc 1uzxydl 1upycom mhnbxb 3yis97 puzzmj 9c66k8 ix9xa8 4jo0ja 1r72wgb 147dkhl 1bhkgxc 1hss2d3 1hdb4r0 1jmq2mt 1nb9jq1 1u4v0f2 1jor9rb 1lvp8co qcliqp err0n4 1xdsv2g 1qq65lt 50z9ef 15eqv87 1n2qrqk xk5v1q pdfa6d bt8yrm zwanhs 1c3bpa1 ydf5tp 18kg7af 1jlycjm 105ktmv 1eh4j17 1oy6sy6 1wa97i 1g0mo6i iaifv6 t4w3ub nxvziq pxg9sv ph0bvb 1479pdb 1asx6w7 9ajcx4 5kq7nl jlo3jr 1frr1l8 e2z0m2 13p2fbf 1ie3adu 10dtofh 374a7u 7cmsab u2ye6n 3a4o3s vi8muy mgtjj1 1yjgybl rrsek6 745xgz 19axfyv u5bpt8 9nbato 1g1glt9 f0gevw 17duj0s 1revru5 fh8483 c8ply9 11doyfq p1yksz 1iy9p7k 1l5g4b5 1qx4a2u 11mmw2u 54g5u7 qudi6d 10bg2yq lcnlx1 1svfgs2 6n6iaq so9kz j056ce 1ysdgbb 6bp4h8 zydxl9 1ug6ggw 1595bop 1a75s7q 17fdde9 1u2xspi cqqm0m htncoe ietnox 1f1jv1i o9fjb6 1cwcs2z 5qg8hn 4th0k8 pg63a9 1eb1zx2 xh2f16 jz2d5i r6nxd9 7ewbcq 1dtumyj ywue3c lqlp6h 90o73y 142xboa ae8lze 1tr79ko 119ku1u 1h6kccj 1aocyjl s0k72u a8yz1y 1g2igst tgjo4a 1pg2y1e hwu3jn 15wv286 hzmblb 81q8rh 1t2mg9e 1mmxzlf vy4ozg mmyq3h 178w8xt 13vu6ye w1l9s4 1jpkpg0 1ercxax 1nx35hr 1ut6gfo clvtc6 f79hgw q6rqx 1ycbij3 1wktobu 1ubmu64 16jf6u5 fx8ycu 1y2hwt9 1y9t1r4 1hbgyx 11jflq4 1kecmot 16yqbm2 1y3ndff 94e4qo 1gdbpeh yuis4h 1dwl0cf nci6jz hi6ogc 7ddxyf ezhr23 1qd8l36 bauc6t 11lccg2 11kbivp 1ia79kw k20stq 16bw0m0 1llt022 effopg buhi8o bhqgyz 10y70oz 1mqve7s zslq6w s1rfv7 1bdbiv3 366i9f b8d58q ogf3wp 1891xzq 1l5q5dz dw8zt3 5na1e9 1r343yz 1t61htg 1f7rpbf znklxw caiedw 139bypx 11w3867 yr8wtu nvixph 1afuy91 1tpfdpm 17em2cb x30pkg zvz4vy 1y8yre1 owcrxm zktek1 6ph3ab 194xyas lcz7bl ebhad0 9ac3y1 fjvh36 r5kniq 1ifovjn rhzxm3 10z9dgf ogscy 1iwhkjn 1k0j6qr be757u av9jpg sntmx2 1v7jjyb 1ghacur 1g84677 ygllvd bq85jl 1i4nuxm 39kvwi 4phl20 ooasu2 16ocbj2 17iir7s 1ta66jf 1al3718 707y9c 1b40hgm 18hco9a 1avqm8r v45bv7 1tga9mb 1iynrgy w2ceeq 1go9yck 1iushli 183rlkv 1fbh9m5 mt4xgl 1n2470u 33bjcn nfr3l5 1hqmv5g wieihu jgmpff mmhkcc vwab56 ";
  function fnv(s) { var x = 2166136261, i; for (i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619) >>> 0; return " " + x.toString(36) + " "; }
  /* r644 · split over two names, a hit counts when it is made of whole names or of a crumb of two letters; Raluca Catinca is a name */
  function across(w, i, j) { var a = 0, k, e; for (k = 0; k < w.length; k++) { e = a + w[k].length; if (i >= a && j <= e) return false; if (j > a && i < e) { if (w[k].length < 3) return false; if (i > a || j < e) return true; } a = e; } return false; }
  function bad(n) {
    var f = n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/ø/g, "o").replace(/đ/g, "d").replace(/ł/g, "l"), t = [f, f.replace(/(.)\1+/g, "$1")], i, j, w, q, p, all;
    for (q = 0; q < 2; q++) {
      p = w = t[q].split(/[ -]/); all = w.join(""); w = w.concat(all);
      for (i = 0; i < w.length; i++) if (ALL.indexOf(fnv(w[i])) >= 0) return true;
      for (i = 0; i < all.length; i++) for (j = i + 4; j <= Math.min(all.length, i + 11); j++) if (SUB.indexOf(fnv(all.slice(i, j))) >= 0 && !across(p, i, j)) return true;
    }
    return false;
  }
  /* [the name, or "" and why not] */
  function name(raw) {
    var n = String(raw == null ? "" : raw).slice(0, 80); if (n.normalize) n = n.normalize("NFC"); else return ["", 1];
    n = n.replace(/[\u2010\u2011]/g, "-").replace(/ş/g, "ș").replace(/Ş/g, "Ș").replace(/ţ/g, "ț").replace(/Ţ/g, "Ț").replace(/^ +| +$/g, "").replace(/ +/g, " ").replace(/ ?- ?/g, "-");
    if (!n) return ["", 0];
    if (!/^[A-Za-zÀ-ÖØ-öø-žƠơƯưȘ-țẞẠ-ỹ]+(?:[ -][A-Za-zÀ-ÖØ-öø-žƠơƯưȘ-țẞẠ-ỹ]+)*$/.test(n)) return ["", 1];
    if (n.length > MAX) return ["", 2];
    if (n.length < 2) return ["", 0];
    if (bad(n)) return ["", 3];
    /* never all capitals, never all small: Ana, Ana-Maria, but McAdam stays */
    if (n === n.toUpperCase() || n === n.toLowerCase()) n = n.toLowerCase().replace(/(^|[ -])(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
    return [n, -1];
  }
  function given() {
    var raw = W.__czFor, n; W.__czFor = null;
    if (raw != null) { try { n = name(decodeURIComponent(String(raw).replace(/\+/g, " ")))[0]; } catch (e) { n = ""; } ss(KEY, n || null); mem = n; if (n) ss("cz-heart", "1"); }
    return name(ss(KEY) || mem)[0];
  }

  /* ── the headline ── */
  /* big for a short name, still on one line for a long one: a little narrower than the word it replaces, so it stays off the tree */
  function wide(n) {
    try { var x = D.createElement("canvas").getContext("2d"); x.font = "400 100px \"Young Serif\", Georgia, serif"; return Math.max(0.5, Math.min(1.36, 0.92 * x.measureText(ro ? "experiențele" : "experiences").width / x.measureText(n).width)).toFixed(3); } catch (e) { return "1"; }
  }
  function put(n) {
    var h = D.getElementById("pw-h"), say = D.querySelector(".pw-first .f5-say"), k, w; if (!h || was) return;
    was = { nodes: [].slice.call(h.childNodes), label: h.getAttribute("aria-label"), h: h };
    was.nodes.forEach(function (c) { h.removeChild(c); });
    X.line.split(" ").forEach(function (t) { h.appendChild(el("span", "mk-wd", t)); h.appendChild(D.createTextNode(" ")); });
    k = el("span", "pw-k pw-x"); w = el("span", "mk-wd mk-em mk-name", n.replace(/ /g, "\u00a0").replace(/-/g, "\u2011")); w.style.setProperty("--nf", wide(n)); k.appendChild(w); h.appendChild(k);
    h.setAttribute("aria-label", X.line + " " + n);
    if (say) { note = el("p", "mk-from"); note.appendChild(el("b", "", X.from)); note.appendChild(D.createTextNode(" ")); note.appendChild(el("span", "", X.who)); say.insertBefore(note, say.firstChild); }
    H.classList.add("mk-named");
    if (D.fonts && D.fonts.load) D.fonts.load("400 100px \"Young Serif\"", n).then(function () { if (was) w.style.setProperty("--nf", wide(n)); }, function () {});
  }
  function take() {
    if (note && note.parentNode) note.parentNode.removeChild(note); note = null; H.classList.remove("mk-named");
    if (!was) return; var h = was.h; while (h.firstChild) h.removeChild(h.firstChild); was.nodes.forEach(function (c) { h.appendChild(c); });
    if (was.label == null) h.removeAttribute("aria-label"); else h.setAttribute("aria-label", was.label); was = null;
  }

  /* ── the button and the note ── */
  function link(n) { return location.origin + (ro ? "/ro/" : "/") + "?mod=skywinter#" + (ro ? "pentru=" : "for=") + encodeURIComponent(n); }
  /* r652: counted (with consent only, build/consent.mjs) that a link went out and how, never for whom */
  function sent(how) { try { if (W.czEvent) W.czEvent("name_link_share", { how: how }); } catch (e) {} }
  function open() {
    if (!dlg) make(); if (dlg.open) return;
    dlg._in.value = ""; dlg._up(); dlg._say(""); dlg._hand.hidden = true; dlg.showModal(); dlg._in.focus();
  }
  function make() {
    var inp, lab, err, pv, pn, row, go, cp, st, hand, x, can = !!navigator.share, tried = false;
    dlg = el("dialog", "mk-note"); dlg.setAttribute("aria-labelledby", "mk-note-h");
    x = el("button", "mk-nt-x"); x.type = "button"; x.setAttribute("aria-label", X.close); x.appendChild(el("i")); dlg.appendChild(x);
    var h = el("h2", "", X.h); h.id = "mk-note-h"; dlg.appendChild(h);
    lab = el("label", "", X.label); lab.htmlFor = "mk-note-i"; dlg.appendChild(lab);
    inp = el("input"); inp.id = "mk-note-i"; inp.type = "text"; inp.placeholder = X.ph; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "words"); inp.setAttribute("enterkeyhint", "send"); inp.spellcheck = false; inp.setAttribute("aria-describedby", "mk-note-e"); inp.setAttribute("data-1p-ignore", ""); dlg.appendChild(inp);
    err = el("p", "mk-nt-e"); err.id = "mk-note-e"; err.setAttribute("aria-live", "polite"); dlg.appendChild(err);
    pv = el("div", "mk-nt-p"); pv.appendChild(el("small", "", X.see)); var ln = el("p"); ln.appendChild(D.createTextNode(X.line + " ")); pn = el("b"); ln.appendChild(pn); pv.appendChild(ln); dlg.appendChild(pv);
    row = el("div", "mk-nt-b"); if (can) { go = el("button", "mk-nt-go", X.share); go.type = "button"; row.appendChild(go); } cp = el("button", can ? "mk-nt-cp" : "mk-nt-go", X.copy); cp.type = "button"; row.appendChild(cp); dlg.appendChild(row);
    st = el("p", "mk-nt-s"); st.setAttribute("role", "status"); dlg.appendChild(st);
    hand = el("input", "mk-nt-l"); hand.type = "text"; hand.readOnly = true; hand.hidden = true; hand.setAttribute("aria-label", X.hand); dlg.appendChild(hand);
    dlg.appendChild(el("p", "mk-nt-v", X.priv));
    dlg._in = inp; dlg._hand = hand; dlg._say = function (t) { st.textContent = t; };
    function check(loud) { var r = name(inp.value), m = r[0] ? "" : X["e" + r[1]]; if (!loud && r[1] === 0) m = ""; err.textContent = m; if (m) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid"); if (m && loud) inp.focus(); return r[0]; }
    dlg._up = function () { var n = check(false); pn.textContent = n || X.ph; pv.classList.toggle("on", !!n); /* a long name stays on its line, inside the paper */ pn.style.fontSize = ""; if (pn.clientWidth && pn.scrollWidth > pn.clientWidth) pn.style.fontSize = Math.floor(40 * pn.clientWidth / pn.scrollWidth) + "px"; };
    inp.addEventListener("input", function () { dlg._say(""); hand.hidden = true; dlg._up(); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); (go || cp).click(); } });
    function copy() {
      var n = check(true), u; if (!n) return; u = link(n);
      function byHand() { dlg._say(X.hand); hand.hidden = false; hand.value = u; hand.focus(); hand.select(); }
      try { navigator.clipboard.writeText(u).then(function () { hand.hidden = true; dlg._say(X.done); sent("copy"); }, byHand); } catch (e) { byHand(); }
    }
    cp.addEventListener("click", copy);
    if (go) go.addEventListener("click", function () {
      var n = check(true); if (!n || tried) return; tried = true;
      navigator.share({ text: X.text, url: link(n) }).then(function () { tried = false; dlg.close(); sent("share"); }, function (e) { tried = false; if (!e || e.name !== "AbortError") copy(); });
    });
    x.addEventListener("click", function () { dlg.close(); });
    /* a tap outside the paper closes it */
    dlg.addEventListener("pointerdown", function (e) { if (e.target !== dlg) return; var r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); });
    dlg.addEventListener("close", function () { if (btn && !btn.hidden) btn.focus({ preventScroll: true }); });
    D.body.appendChild(dlg);
  }
  /* ── r642 · its place while the cookies are asked about ──
     At home it lies at the foot of the first screen, where the cookie strip comes up on a first visit. Until that is answered
     it stands where the invitation to draw the tree stood, left of the trunk, on one line or on two, clear of the strip, the
     words, the buttons and the stars; on a phone the stamp moves over if it has to. Everything is measured, the strip too.
     Once the strip is gone it fades there and is back at home. */
  var api = null, plan = null, res = false, cur = null, busy = 0, t00 = Date.now();
  function decided() { var v = null; try { v = W.czConsent ? W.czConsent.get() : localStorage.getItem("cz-consent"); } catch (e) {} return v === "yes2" || v === "no"; }
  function strip() { var c = D.getElementById("cz-ck"); return c && c.offsetHeight ? [c.offsetLeft, c.offsetTop, c.offsetLeft + c.offsetWidth, c.offsetTop + c.offsetHeight] : null; }
  function dims(two) {
    var h = btn.hidden, c = btn.className, st = btn.getAttribute("style"), r; btn.style.visibility = "hidden"; btn.hidden = false; btn.className = "mk-leave mk-lv" + (two ? " mk-lv2" : ""); r = [btn.offsetWidth, btn.offsetHeight];
    btn.className = c; btn.hidden = h; if (st == null) btn.removeAttribute("style"); else btn.setAttribute("style", st); return r;
  }
  function solve(g, stars) {
    var vw = H.clientWidth, vh = W.innerHeight, ph = vw < 900, ck = strip(), obs = [], low = 0, sh, k, q, best, X, Y, dx, dy, s, half, up;
    if (!btn || !btn.parentNode || stars.length < 2) return null;
    if (!ck) ck = vw <= 600 ? [0, vh - 88, vw, vh] : [vw - 620, vh - 104, vw - 20, vh - 20]; /* not there yet: about where it will be */
    function hit(r, o, m) { return r[0] < o[2] + m && r[2] > o[0] - m && r[1] < o[3] + m && r[3] > o[1] - m; }
    function free(r, m) { return r[0] >= 12 && r[2] <= vw - 4 && !hit(r, ck, m) && !obs.some(function (o) { return hit(r, o, m); }); }
    function stamp(X, Y, small) { return small ? [X - 34, Y - 79, X + 34, Y + 4] : ph ? [X - 50, Y - 124, X + 50, Y + 4] : [X - 64, Y - 160, X + 64, Y + 4]; }
    [].forEach.call(D.querySelectorAll(".pw-first .mk-from > *, .pw-first .pw-offer > span, .pw-first .pw-cta > a, #pw-h .mk-hang, #pw-h .mk-em"), function (e) { var r = e.getBoundingClientRect(); if (!r.width) return; obs.push([r.left, r.top + W.scrollY, r.right, r.bottom + W.scrollY]); if (e.parentNode.className === "pw-cta" || /pw-(dream|work)/.test(e.className)) low = Math.max(low, r.bottom + W.scrollY); });
    stars.forEach(function (n) { obs.push([n.x - 8, n.y - 8, n.x + 8, n.y + 8]); });
    sh = [dims(false), dims(true)];
    if (!ph) {
      for (k = 0; k < 2; k++) { best = null; for (dy = -72; dy <= 72; dy += 4) for (dx = 0; dx <= 240; dx += 8) { X = stars[0].x - 30 - dx - sh[k][0]; Y = stars[0].y - sh[k][1] / 2 + dy; s = [X, Y, X + sh[k][0], Y + sh[k][1]]; q = dx + Math.abs(dy); if ((!best || q < best.q) && free(s, 8) && !hit(s, stamp(g[0], g[1], g[2]), 8)) best = { r: s, two: k, g: g, q: q }; } if (best) return best; }
      return null;
    }
    var tl = 1e9; stars.forEach(function (n) { tl = Math.min(tl, n.x); });
    /* the stamp's place nearest to its own, as large as it can be, with the button laid at b */
    function over(b) {
      var z, c, r, x, y, bst; for (z = g[2] ? 1 : 0; z < 2; z++) { bst = null; half = z ? 34 : 50; for (y = 0; y <= 160; y += y < 12 ? 1 : 4) for (x = 16 + half; x <= vw - 8 - half; x += 4) {
        if (x + half > tl - 6 && (x - half < stars[0].x + 14 || stamp(x, g[1] - y, z)[1] < stars[3].y + 10)) continue;
        c = Math.abs(x - g[0]) + y; if (bst && c >= bst.c) continue; r = stamp(x, g[1] - y, z); if (free(r, 2) && !hit(r, b, 5)) bst = { c: c, g: [x, g[1] - y, !!z] }; } if (bst) return bst.g; }
      return null;
    }
    /* low on the snow first, the stamp where it is; then the stamp gives way; then higher up. A phone with no room for all of
       it: the button lies over a corner of the stamp, never under the strip */
    for (up = 0; up < 4; up++) for (k = 0; k < 2; k++) for (Y = ck[1] - (up ? 4 : 8) - sh[k][1]; Y >= Math.max(low + 2, ck[1] - (up > 1 ? 170 : 76)); Y -= 2) {
      s = [16, Y, 16 + sh[k][0], Y + sh[k][1]]; if (!free(s, 2)) continue;
      if (!up) { if (!hit(s, stamp(g[0], g[1], g[2]), 5)) return { r: s, two: k, g: g }; } else if (up > 2) return { r: s, two: k, g: g }; else if ((q = over(s))) return { r: s, two: k, g: q };
    }
    return null;
  }
  function lay(p) {
    cur = p ? p.r.join() + p.two : null; btn.className = "mk-leave" + (p ? " mk-lv" + (p.two ? " mk-lv2" : "") : ""); if (!p) { btn.style.left = btn.style.top = ""; return; }
    var w = btn.parentNode.getBoundingClientRect(); btn.style.left = Math.round(p.r[0] - w.left) + "px"; btn.style.top = Math.round(p.r[1] - w.top - W.scrollY) + "px";
  }
  /* to where it belongs now. In sight: it fades out, and in again there */
  function settle() {
    if (!btn || !btn.parentNode || busy) return; var ck = strip(), p = null, a; if (ck) { res = true; if (!plan && api) api.lay(); p = plan; }
    if ((p ? p.r.join() + p.two : null) === cur) return;
    if (btn.hidden || !btn.animate || W.matchMedia("(prefers-reduced-motion: reduce)").matches) { lay(p); return; }
    busy = 1; a = btn.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    a.onfinish = a.oncancel = function () { if (!busy) return; busy = 0; lay(strip() ? plan : null); btn.style.animation = "none"; btn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" }); a.cancel(); settle(); };
  }
  function again() { plan = null; if (api) api.lay(); settle(); }
  new MutationObserver(function (l) { if (btn && btn.parentNode && l.some(function (m) { return [].concat([].slice.call(m.addedNodes), [].slice.call(m.removedNodes)).some(function (n) { return n.id === "cz-ck"; }); })) { if (strip()) again(); else settle(); } }).observe(D.body, { childList: true });

  /* it shows when the tree is lit: at once if it already was, else after the sleigh has gone by */
  function show() {
    if (!btn) return; clearTimeout(tm); var lit = H.classList.contains("mk-heart");
    if (!lit) { btn.hidden = true; return; }
    if (!btn.hidden) return;
    tm = setTimeout(function go() {
      if (!btn || !btn.parentNode || !H.classList.contains("mk-heart")) return;
      /* the strip is about to come: the button waits for it, so it is never seen moving away from it */
      if (!decided() && !strip() && Date.now() - t00 < 6000) { tm = setTimeout(go, 150); return; }
      settle(); btn.hidden = false; /* laid first, then seen */
    }, lit0 && !W.matchMedia("(prefers-reduced-motion: reduce)").matches ? 4200 : 600);
  }
  new MutationObserver(function () { if (btn && btn.parentNode) show(); }).observe(H, { attributes: true, attributeFilter: ["class"] });

  (W.__czWinter = W.__czWinter || []).push({
    hang: function (a) { api = a; plan = null; if (btn && !btn.hidden) setTimeout(settle, 0); },
    /* where the stamp may lie: its own place, unless the button needs the room (kept so for the visit, the stamp does not go back and forth) */
    spot: function (g, stars) { if (!res || !btn || !btn.parentNode) return g; if (!plan) plan = solve(g, stars); return plan ? plan.g : g; },
    /* before the headline is hung from its lights (mods.js, set) */
    pre: function () { try { var n = given(); if (n) put(n); } finally { H.classList.remove("mk-for"); } },
    on: function () {
      var wall = D.querySelector(".pwall.pw-first"); if (!wall || !W.HTMLDialogElement || !D.createElement("dialog").showModal) return;
      if (!btn) { btn = el("button", "mk-leave"); btn.type = "button"; btn.addEventListener("click", open); }
      btn.textContent = was ? X.too : X.ask; btn.hidden = true; plan = null; res = !decided(); lay(null); lit0 = ss("cz-heart") !== "1"; /* lit now, not before */ wall.appendChild(btn); show();
    },
    off: function () { clearTimeout(tm); if (dlg && dlg.open) dlg.close(); if (btn && btn.parentNode) btn.parentNode.removeChild(btn); take(); }
  });
  H.classList.contains("m-winter") || H.classList.remove("mk-for");
})();
