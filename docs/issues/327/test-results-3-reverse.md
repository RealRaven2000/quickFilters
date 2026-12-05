## Review

- PASS for retaining all 11 records during folder-tree copy from Local Folders to IMAP. The worker and HTML assistant both receive 11 entries, and API lookup succeeds for all 11 distinct preview IDs while navigating the previews.
- The worker starts at 14:03:25.943, about ten seconds after the drop at 14:03:15.935. This is consistent with the fixed timeout fallback; the log does not establish that the upload completed before the assistant opened.
- Preview API IDs and locations refer to the original Local Folders messages, which remain available during a copy. The screenshot's Local Folders location is therefore expected. This exercises the timer fallback to original headers, while preview metadata still comes from the API; it does not exercise the captured-metadata preview fallback.
- The two records sharing Message-ID remain distinct as API IDs 103 and 104, with different sizes (256344 and 273842 bytes) and timestamps one second apart.
- Filter creation processes a message list of 11 using the custom "Nach Domain" template, adds conditions, opens the filter editor, and returns success after the editor closes. No exception or failure is recorded in this log. This confirms filter construction, not execution of the resulting filter against mail.
- Still needed for source-removal coverage: a move test, since copying leaves source messages available for API preview lookup.

## Original test notes and console output

Copy files Local Folders => IMAP Folder:

quickFilters {EVENTS,MSGMOVE} 14:3:15.934  [38588 ms]   
 onFolderTreeViewDrop
target = to-imap qFilters-utils.js:1093:13
quickFilters {DND} 14:3:15.935  [1 ms]   
 onDrop: 11 messageUris to imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327/to-imap qFilters-utils.js:1093:13
quickFilters {DND} 14:3:15.935  [0 ms]   
 quickFilters.Util.createMessageIdArray: target = undefined qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.936  [1 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#44
  target folder=to-imap
  message Id=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
  subject=[filtaquilla/saveas] Кассовый чек от ООО, "Лабиринт.РУ" 07.08.2021
  recipients=thunderbirddaily67 <thunderbirddaily67@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.936  [0 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#34
  target folder=to-imap
  message Id=edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com
  author=Thunderbird Daily-Addons <thunderbirddaily@gmail.com>
  subject=Fwd: [quickFilters] issue 80: forward mail with attachment. 6
  recipients=thunderbirddaily67@gmail.com
  filterAction=--
  cc=
  bcc=
  author=Thunderbird Daily-Addons <thunderbirddaily@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.937  [1 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#41
  target folder=to-imap
  message Id=395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com
  author=Douglas Moore <mooredj19@gmail.com>
  subject=[SmartTemplates] [Technical] (4.7) Common doesn't work
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Douglas Moore <mooredj19@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.938  [1 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#39
  target folder=to-imap
  message Id=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
  subject=POSTA CERTIFICATA: Invio File 14628336056
  recipients=emainformatica_fatture@pec.net
  filterAction=--
  cc=
  bcc=
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.939  [1 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#40
  target folder=to-imap
  message Id=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
  subject=POSTA CERTIFICATA: Invio File 14628336056
  recipients=emainformatica_fatture@pec.net
  filterAction=--
  cc=
  bcc=
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.940  [1 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#43
  target folder=to-imap
  message Id=49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=Filtaquilla attachment test - LARGE A - 17
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.940  [0 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#42
  target folder=to-imap
  message Id=e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=Filtaquilla attachment test - LARGE B - 17
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.940  [0 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#38
  target folder=to-imap
  message Id=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.941  [1 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#35
  target folder=to-imap
  message Id=72ff8048-386e-49b3-8790-cad641c2e024@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.941  [0 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#37
  target folder=to-imap
  message Id=a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:15.941  [0 ms]   
 Message(
  Uri=mailbox-message://nobody@Local%20Folders/testLocal/qi327#36
  target folder=to-imap
  message Id=5b478494-f36c-415f-84ef-49b075ef575c@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited test 2
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters 14:3:15.942  [1 ms]   
 Drop event detected! qFilters-utils.js:971:13
quickFilters {CREATEFILTER} 14:3:25.943  [10001 ms]   
 startFilterAssistant() - [1] current template - before assistant: "quickFilterCustomTemplate: Nach Domain" qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.EXEC} 14:3:25.943  [0 ms]   
 createFilterQuickFilterExec() start 
Object { sourceFolder: XPCWrappedNative_NoHelper, targetFolder: XPCWrappedNative_NoHelper, messageList: (11) […], filterAction: 16, filterActionExt: null, isMsgContext: false, context: "onTreeviewDrop" }
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.945  [2 ms]   
 Message(
  sourceFolder=qi327
  target folder=to-imap
  message Id=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
  subject=[filtaquilla/saveas] Кассовый чек от ООО, "Лабиринт.РУ" 07.08.2021
  recipients=thunderbirddaily67 <thunderbirddaily67@gmail.com>
  filterAction=16
  cc=
  bcc=
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.945  [0 ms]   
 folders: to-imap, qi327 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.946  [1 ms]   
 cloning header[0] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.946  [0 ms]   
 COPIED     ***********************
 property messageId                 : a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com - string
 property messageKey                : 44 - number
 property accountKey                :  - string
 property author                    : Tb daily 67 <thunderbirddaily67@gmail.com> - string
 property subject                   : =?UTF-8?B?W2ZpbHRhcXVpbGxhL3NhdmVhc10g0JrQsNGB0YHQvtCy0YvQuSDRh9C1?= =?UTF-8?B?0Log0L7RgiDQntCe0J4sICLQm9Cw0LHQuNGA0LjQvdGCLtCg0KMiIDA3LjA4LjIw?= =?UTF-8?Q?21?= - string
 property recipients                : thunderbirddaily67 <thunderbirddaily67@gmail.com> - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : Tb daily 67 <thunderbirddaily67@gmail.com> - string
 property mime2DecodedSubject       : [filtaquilla/saveas] Кассовый чек от ООО, "Лабиринт.РУ" 07.08.2021 - string
 property mime2DecodedRecipients    : thunderbirddaily67 <thunderbirddaily67@gmail.com> - string
 property date                      : 1628768939000000 - number
 property dateInSeconds             : 1628768939 - number
 property lineCount                 : 15708 - number
 property priority                  : 5 - number
 property isFlagged                 : false - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  : nonjunk - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.947  [1 ms]   
 Message(
  [to-imap] restore messageList[0] Id =a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com
  target folder=to-imap
  message Id=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
  subject=[filtaquilla/saveas] Кассовый чек от ООО, "Лабиринт.РУ" 07.08.2021
  recipients=thunderbirddaily67 <thunderbirddaily67@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.947  [0 ms]   
 cloned header[0] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.947  [0 ms]   
 cloning header[1] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.947  [0 ms]   
 COPIED     ***********************
 property messageId                 : edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com - string
 property messageKey                : 34 - number
 property accountKey                :  - string
 property author                    : Thunderbird Daily-Addons <thunderbirddaily@gmail.com> - string
 property subject                   : Fwd: [quickFilters] issue 80: forward mail with attachment. 6 - string
 property recipients                : thunderbirddaily67@gmail.com - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : Thunderbird Daily-Addons <thunderbirddaily@gmail.com> - string
 property mime2DecodedSubject       : Fwd: [quickFilters] issue 80: forward mail with attachment. 6 - string
 property mime2DecodedRecipients    : thunderbirddaily67@gmail.com - string
 property date                      : 1645984429000000 - number
 property dateInSeconds             : 1645984429 - number
 property lineCount                 : 2202 - number
 property priority                  : 1 - number
 property isFlagged                 : false - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  : nonjunk - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.947  [0 ms]   
 Message(
  [to-imap] restore messageList[1] Id =edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com
  target folder=to-imap
  message Id=edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com
  author=Thunderbird Daily-Addons <thunderbirddaily@gmail.com>
  subject=Fwd: [quickFilters] issue 80: forward mail with attachment. 6
  recipients=thunderbirddaily67@gmail.com
  filterAction=
  cc=
  bcc=
  author=Thunderbird Daily-Addons <thunderbirddaily@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.947  [0 ms]   
 cloned header[1] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.948  [1 ms]   
 cloning header[2] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.948  [0 ms]   
 COPIED     ***********************
 property messageId                 : 395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com - string
 property messageKey                : 41 - number
 property accountKey                :  - string
 property author                    : Douglas Moore <mooredj19@gmail.com> - string
 property subject                   : [SmartTemplates] [Technical] (4.7) Common doesn't work - string
 property recipients                : Axel Grude <axel.grude@gmail.com> - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : Douglas Moore <mooredj19@gmail.com> - string
 property mime2DecodedSubject       : [SmartTemplates] [Technical] (4.7) Common doesn't work - string
 property mime2DecodedRecipients    : Axel Grude <axel.grude@gmail.com> - string
 property date                      : 1730483456000000 - number
 property dateInSeconds             : 1730483456 - number
 property lineCount                 : 3780 - number
 property priority                  : 1 - number
 property isFlagged                 : false - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  :  - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.948  [0 ms]   
 Message(
  [to-imap] restore messageList[2] Id =395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com
  target folder=to-imap
  message Id=395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com
  author=Douglas Moore <mooredj19@gmail.com>
  subject=[SmartTemplates] [Technical] (4.7) Common doesn't work
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Douglas Moore <mooredj19@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.948  [0 ms]   
 cloned header[2] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.948  [0 ms]   
 cloning header[3] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.948  [0 ms]   
 COPIED     ***********************
 property messageId                 : 3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it - string
 property messageKey                : 39 - number
 property accountKey                :  - string
 property author                    : "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> - string
 property subject                   : POSTA CERTIFICATA: Invio File 14628336056 - string
 property recipients                : emainformatica_fatture@pec.net - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> - string
 property mime2DecodedSubject       : POSTA CERTIFICATA: Invio File 14628336056 - string
 property mime2DecodedRecipients    : emainformatica_fatture@pec.net - string
 property date                      : 1746705909000000 - number
 property dateInSeconds             : 1746705909 - number
 property lineCount                 : 3303 - number
 property priority                  : 1 - number
 property isFlagged                 : true - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  : $label4 nonjunk - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.948  [0 ms]   
 Message(
  [to-imap] restore messageList[3] Id =3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  target folder=to-imap
  message Id=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
  subject=POSTA CERTIFICATA: Invio File 14628336056
  recipients=emainformatica_fatture@pec.net
  filterAction=
  cc=
  bcc=
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.949  [1 ms]   
 cloned header[3] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.949  [0 ms]   
 cloning header[4] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.949  [0 ms]   
 COPIED     ***********************
 property messageId                 : 3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it - string
 property messageKey                : 40 - number
 property accountKey                :  - string
 property author                    : "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> - string
 property subject                   : POSTA CERTIFICATA: Invio File 14628336056 - string
 property recipients                : emainformatica_fatture@pec.net - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> - string
 property mime2DecodedSubject       : POSTA CERTIFICATA: Invio File 14628336056 - string
 property mime2DecodedRecipients    : emainformatica_fatture@pec.net - string
 property date                      : 1746705910000000 - number
 property dateInSeconds             : 1746705910 - number
 property lineCount                 : 3561 - number
 property priority                  : 1 - number
 property isFlagged                 : false - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  : evidenza - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.949  [0 ms]   
 Message(
  [to-imap] restore messageList[4] Id =3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  target folder=to-imap
  message Id=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
  subject=POSTA CERTIFICATA: Invio File 14628336056
  recipients=emainformatica_fatture@pec.net
  filterAction=
  cc=
  bcc=
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.950  [1 ms]   
 cloned header[4] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.950  [0 ms]   
 cloning header[5] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.950  [0 ms]   
 COPIED     ***********************
 property messageId                 : 49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com - string
 property messageKey                : 43 - number
 property accountKey                :  - string
 property author                    : Axel Grude <axel.grude@gmail.com> - string
 property subject                   : Filtaquilla attachment test - LARGE A - 17 - string
 property recipients                : TB Daily 67 <thunderbirddaily67@gmail.com> - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : Axel Grude <axel.grude@gmail.com> - string
 property mime2DecodedSubject       : Filtaquilla attachment test - LARGE A - 17 - string
 property mime2DecodedRecipients    : TB Daily 67 <thunderbirddaily67@gmail.com> - string
 property date                      : 1746777889000000 - number
 property dateInSeconds             : 1746777889 - number
 property lineCount                 : 19739 - number
 property priority                  : 1 - number
 property isFlagged                 : false - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  : nonjunk custom-1 - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.950  [0 ms]   
 Message(
  [to-imap] restore messageList[5] Id =49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com
  target folder=to-imap
  message Id=49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=Filtaquilla attachment test - LARGE A - 17
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.950  [0 ms]   
 cloned header[5] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.950  [0 ms]   
 cloning header[6] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.950  [0 ms]   
 COPIED     ***********************
 property messageId                 : e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com - string
 property messageKey                : 42 - number
 property accountKey                :  - string
 property author                    : Axel Grude <axel.grude@gmail.com> - string
 property subject                   : Filtaquilla attachment test - LARGE B - 17 - string
 property recipients                : TB Daily 67 <thunderbirddaily67@gmail.com> - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : Axel Grude <axel.grude@gmail.com> - string
 property mime2DecodedSubject       : Filtaquilla attachment test - LARGE B - 17 - string
 property mime2DecodedRecipients    : TB Daily 67 <thunderbirddaily67@gmail.com> - string
 property date                      : 1746777900000000 - number
 property dateInSeconds             : 1746777900 - number
 property lineCount                 : 23736 - number
 property priority                  : 1 - number
 property isFlagged                 : false - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  : nonjunk custom-1 - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.951  [1 ms]   
 Message(
  [to-imap] restore messageList[6] Id =e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com
  target folder=to-imap
  message Id=e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=Filtaquilla attachment test - LARGE B - 17
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.951  [0 ms]   
 cloned header[6] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.951  [0 ms]   
 cloning header[7] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.951  [0 ms]   
 COPIED     ***********************
 property messageId                 : 750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com - string
 property messageKey                : 38 - number
 property accountKey                :  - string
 property author                    : Axel Grude <axel.grude@gmail.com> - string
 property subject                   : =?utf-8?q?=5BquickFilters=5D_test_-_subject_edited?= - string
 property recipients                : TB Daily 67 <thunderbirddaily67@gmail.com> - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : Axel Grude <axel.grude@gmail.com> - string
 property mime2DecodedSubject       : [quickFilters] test - subject edited - string
 property mime2DecodedRecipients    : TB Daily 67 <thunderbirddaily67@gmail.com> - string
 property date                      : 1671889479000000 - number
 property dateInSeconds             : 1671889479 - number
 property lineCount                 : 134 - number
 property priority                  : 1 - number
 property isFlagged                 : false - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  :  - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.951  [0 ms]   
 Message(
  [to-imap] restore messageList[7] Id =750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  target folder=to-imap
  message Id=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.951  [0 ms]   
 cloned header[7] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.951  [0 ms]   
 cloning header[8] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.952  [1 ms]   
 COPIED     ***********************
 property messageId                 : 72ff8048-386e-49b3-8790-cad641c2e024@gmail.com - string
 property messageKey                : 35 - number
 property accountKey                :  - string
 property author                    : Thunderbird Daily <thunderbirddaily67@gmail.com> - string
 property subject                   : [quickFilters] test - subject edited - string
 property recipients                : Axel Grude <axel.grude@gmail.com> - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : Thunderbird Daily <thunderbirddaily67@gmail.com> - string
 property mime2DecodedSubject       : [quickFilters] test - subject edited - string
 property mime2DecodedRecipients    : Axel Grude <axel.grude@gmail.com> - string
 property date                      : 1774818349000000 - number
 property dateInSeconds             : 1774818349 - number
 property lineCount                 : 269 - number
 property priority                  : 6 - number
 property isFlagged                 : false - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  :  - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.952  [0 ms]   
 Message(
  [to-imap] restore messageList[8] Id =72ff8048-386e-49b3-8790-cad641c2e024@gmail.com
  target folder=to-imap
  message Id=72ff8048-386e-49b3-8790-cad641c2e024@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.952  [0 ms]   
 cloned header[8] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.952  [0 ms]   
 cloning header[9] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.952  [0 ms]   
 COPIED     ***********************
 property messageId                 : a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com - string
 property messageKey                : 37 - number
 property accountKey                :  - string
 property author                    : Thunderbird Daily <thunderbirddaily67@gmail.com> - string
 property subject                   : [quickFilters] test - subject edited - string
 property recipients                : Axel Grude <axel.grude@gmail.com> - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : Thunderbird Daily <thunderbirddaily67@gmail.com> - string
 property mime2DecodedSubject       : [quickFilters] test - subject edited - string
 property mime2DecodedRecipients    : Axel Grude <axel.grude@gmail.com> - string
 property date                      : 1717684219000000 - number
 property dateInSeconds             : 1717684219 - number
 property lineCount                 : 345 - number
 property priority                  : 1 - number
 property isFlagged                 : false - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  :  - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.952  [0 ms]   
 Message(
  [to-imap] restore messageList[9] Id =a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com
  target folder=to-imap
  message Id=a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.953  [1 ms]   
 cloned header[9] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.953  [0 ms]   
 cloning header[10] in to-imap ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.953  [0 ms]   
 COPIED     ***********************
 property messageId                 : 5b478494-f36c-415f-84ef-49b075ef575c@gmail.com - string
 property messageKey                : 36 - number
 property accountKey                :  - string
 property author                    : Thunderbird Daily <thunderbirddaily67@gmail.com> - string
 property subject                   : [quickFilters] test - subject edited test 2 - string
 property recipients                : Axel Grude <axel.grude@gmail.com> - string
 property ccList                    :  - string
 property bccList                   :  - string
 property mime2DecodedAuthor        : Thunderbird Daily <thunderbirddaily67@gmail.com> - string
 property mime2DecodedSubject       : [quickFilters] test - subject edited test 2 - string
 property mime2DecodedRecipients    : Axel Grude <axel.grude@gmail.com> - string
 property date                      : 1717684260000000 - number
 property dateInSeconds             : 1717684260 - number
 property lineCount                 : 161 - number
 property priority                  : 1 - number
 property isFlagged                 : true - boolean
STRING PROPERTIES  **********
 property PreviewText               :  - string
 property Keywords                  : nonjunk accessibility - string
NOT COPIED     *******************
 property label                     : undefined - undefined
 property Charset                   : undefined - undefined
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.953  [0 ms]   
 Message(
  [to-imap] restore messageList[10] Id =5b478494-f36c-415f-84ef-49b075ef575c@gmail.com
  target folder=to-imap
  message Id=5b478494-f36c-415f-84ef-49b075ef575c@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited test 2
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:3:25.953  [0 ms]   
 cloned header[10] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.953  [0 ms]   
  Starting source folder validation for qi327
 current template: "quickFilterCustomTemplate: Nach Domain"
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:25.953  [0 ms]   
 Validation passed: server of sourceFolder qi327 can have filters qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:26.12  [59 ms]   
 messageList.length = 11 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:26.12  [0 ms]   
 got msg; messageKey=44 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:26.13  [1 ms]   
 Message(
  messageKey=44
  target folder=to-imap
  message Id=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
  subject=[filtaquilla/saveas] Кассовый чек от ООО, "Лабиринт.РУ" 07.08.2021
  recipients=thunderbirddaily67 <thunderbirddaily67@gmail.com>
  filterAction=16
  cc=
  bcc=
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:26.13  [0 ms]   
 parsing msg header... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:26.13  [0 ms]   
 emailAddress = thunderbirddaily67@gmail.com, ccAddress = N/A, bccAddress = N/A qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:26.13  [0 ms]   
 message header parsed. qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:3:26.13  [0 ms]   
 previewText=(empty) qFilters-utils.js:1093:13
quickFilters 14:3:26.14  [1 ms]   
 Check for merging - omitting Filter because action cannot be retrieved: quickFilterCustomTemplate: Nach Domain qFilters-utils.js:971:13
HTML Assistant Request Id: assistant_6b1419ae qFilters-utils.js:1066:13
quickFilters {ASSISTANT.MSG} 14:3:26.17  [3 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=108, type=number, headerId=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com, time=1796479406017 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.18  [1 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=98, type=number, headerId=edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com, time=1796479406018 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.20  [2 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=105, type=number, headerId=395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com, time=1796479406020 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.21  [1 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=103, type=number, headerId=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it, time=1796479406021 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.23  [2 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=104, type=number, headerId=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it, time=1796479406023 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.24  [1 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=107, type=number, headerId=49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com, time=1796479406024 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.25  [1 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=106, type=number, headerId=e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com, time=1796479406025 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.27  [2 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=102, type=number, headerId=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com, time=1796479406027 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.28  [1 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=99, type=number, headerId=72ff8048-386e-49b3-8790-cad641c2e024@gmail.com, time=1796479406028 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.30  [2 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=101, type=number, headerId=a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com, time=1796479406030 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:3:26.31  [1 ms]   
 Preview conversion: request=assistant_6b1419ae, apiId=100, type=number, headerId=5b478494-f36c-415f-84ef-49b075ef575c@gmail.com, time=1796479406031 qFilters-utils.js:1093:13
quickFilters {BUILDFILTER} 14:3:26.32  [1 ms]   
 Calling background with function: quickFiltersAssistant
Current template: "quickFilterCustomTemplate: Nach Domain" 
Object { func: "quickFiltersAssistant", context: "onTreeviewDrop", preview: {…}, requestId: "assistant_6b1419ae", selectedApiMessages: (11) […], movePreview: null, filterAction: 16, filterActionExt: null, sourceFolder: {…}, targetFolder: {…} }
qFilters-utils.js:1093:13
=========================
BACKGROUND LISTENER received: quickFiltersAssistant
========================= qFi-background.js:998:15
quickFilters 14:3:26.131  [99 ms]   
 displayAssistant()
context=onTreeviewDrop
requestId=assistant_6b1419ae qFilters-utils.js:971:13
quickFilters 14:3:26.131  [0 ms]   
 assistantURL=moz-extension://e25051b7-7b75-4282-8032-c438e8d1a5da/html/filterAssistant.html qFilters-utils.js:971:13
quickFilters 14:3:26.132  [1 ms]   
 url=moz-extension://e25051b7-7b75-4282-8032-c438e8d1a5da/html/filterAssistant.html qFilters-utils.js:971:13
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157
quickFilters 14:3:26.135  [3 ms]   
 FiltersAPI.getFilters(mailbox://nobody@Local%20Folders/testLocal/qi327) qFilters-utils.js:971:13
quickFilters 14:3:26.135  [0 ms]   
 found 11 filters for server[server2] Local Folders. Iterating... qFilters-utils.js:971:13
WebExtensions: No action[0], skipping filter quickFilterCustomTemplate: Nach Domain... implementation.js:222
Selected Mails from API: 
Array(11) [ {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, … ]
qFi-background.js:480:13
selectedFilters: undefined qFi-background.js:481:13
load event fired! filterAssistant.js:102:13
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157
quickFilters 14:3:26.637  [502 ms]   
 FiltersAPI.getFilters(mailbox://nobody@Local%20Folders) qFilters-utils.js:971:13
quickFilters 14:3:26.637  [0 ms]   
 found 11 filters for server[server2] Local Folders. Iterating... qFilters-utils.js:971:13
quickFilters {ASSISTANT.MSG} [logTime init]
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=108, type=number, count=11, time=1796479406642 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:3:26.651 [2 ms]   
 previewFromApi() Loading message id: 108... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:3:26.663 [12 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=108, type=number, time=1796479406662 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:3:26.665 [2 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Tb daily 67 <thunderbirddaily67@gmail.com>", recipients=["thunderbirddaily67 <thunderbirddaily67@gmail.com>"], subject="[filtaquilla/saveas] Кассовый чек от ООО, \"Лабиринт.РУ\" 07.08.2021", date="2021-08-12T11:48:59.000Z", size=6011487, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:3:26.667 [2 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:3:26.671 [4 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Tb daily 67 <thunderbirddaily67@gmail.com>", to="thunderbirddaily67 <thunderbirddaily67@gmail.com>", subject="[filtaquilla/saveas] Кассовый чек от ООО, \"Лабиринт.РУ\" 07.08.2021", date="12/8/2021, 12:48:59" assistant-util.js:61:13
quickFilters 14:3:26.673 [2 ms]   
 selectTemplateItemTimer() assistant-util.js:42:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.815  [29178 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.818  [3 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.821  [3 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.822  [1 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.824  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.824  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.825  [1 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.825  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.827  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.829  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.830  [1 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.832  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.833  [1 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:3:55.837  [4 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:4:29.407 [62734 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=98, type=number, count=11, time=1796479469403 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:29.408 [1 ms]   
 previewFromApi() Loading message id: 98... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:29.422 [14 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=98, type=number, time=1796479469421 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:29.423 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Thunderbird Daily-Addons <thunderbirddaily@gmail.com>", recipients=["thunderbirddaily67@gmail.com"], subject="Fwd: [quickFilters] issue 80: forward mail with attachment. 6", date="2022-02-27T17:53:49.000Z", size=115309, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:29.425 [2 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:29.429 [4 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Thunderbird Daily-Addons <thunderbirddaily@gmail.com>", to="thunderbirddaily67@gmail.com", subject="Fwd: [quickFilters] issue 80: forward mail with attachment. 6", date="27/2/2022, 17:53:49" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:30.349 [920 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=105, type=number, count=11, time=1796479470347 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:30.350 [1 ms]   
 previewFromApi() Loading message id: 105... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:30.358 [8 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=105, type=number, time=1796479470357 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:30.359 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Douglas Moore <mooredj19@gmail.com>", recipients=["Axel Grude <axel.grude@gmail.com>"], subject="[SmartTemplates] [Technical] (4.7) Common doesn't work", date="2024-11-01T17:50:56.000Z", size=212609, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:30.360 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:30.362 [2 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Douglas Moore <mooredj19@gmail.com>", to="Axel Grude <axel.grude@gmail.com>", subject="[SmartTemplates] [Technical] (4.7) Common doesn't work", date="1/11/2024, 17:50:56" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:31.109 [747 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=103, type=number, count=11, time=1796479471106 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:31.111 [2 ms]   
 previewFromApi() Loading message id: 103... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:31.123 [12 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=103, type=number, time=1796479471123 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:31.124 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="\"Per conto di: sdi12@pec.fatturapa.it\" <posta-certificata@legalmail.it>", recipients=["emainformatica_fatture@pec.net"], subject="POSTA CERTIFICATA: Invio File 14628336056", date="2025-05-08T12:05:09.000Z", size=256344, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:31.125 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:31.128 [3 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="\"Per conto di: sdi12@pec.fatturapa.it\" <posta-certificata@legalmail.it>", to="emainformatica_fatture@pec.net", subject="POSTA CERTIFICATA: Invio File 14628336056", date="8/5/2025, 13:05:09" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:44.678 [13550 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=104, type=number, count=11, time=1796479484673 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:44.680 [2 ms]   
 previewFromApi() Loading message id: 104... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:44.697 [17 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=104, type=number, time=1796479484696 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:44.698 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="\"Per conto di: sdi12@pec.fatturapa.it\" <posta-certificata@legalmail.it>", recipients=["emainformatica_fatture@pec.net"], subject="POSTA CERTIFICATA: Invio File 14628336056", date="2025-05-08T12:05:10.000Z", size=273842, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:44.700 [2 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:44.703 [3 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="\"Per conto di: sdi12@pec.fatturapa.it\" <posta-certificata@legalmail.it>", to="emainformatica_fatture@pec.net", subject="POSTA CERTIFICATA: Invio File 14628336056", date="8/5/2025, 13:05:10" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.207 [504 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=107, type=number, count=11, time=1796479485205 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.209 [2 ms]   
 previewFromApi() Loading message id: 107... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.220 [11 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=107, type=number, time=1796479485219 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.221 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Axel Grude <axel.grude@gmail.com>", recipients=["TB Daily 67 <thunderbirddaily67@gmail.com>"], subject="Filtaquilla attachment test - LARGE A - 17", date="2025-05-09T08:04:49.000Z", size=1464465, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.222 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.225 [3 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Axel Grude <axel.grude@gmail.com>", to="TB Daily 67 <thunderbirddaily67@gmail.com>", subject="Filtaquilla attachment test - LARGE A - 17", date="9/5/2025, 09:04:49" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.865 [640 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=106, type=number, count=11, time=1796479485861 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.866 [1 ms]   
 previewFromApi() Loading message id: 106... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.874 [8 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=106, type=number, time=1796479485874 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.875 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Axel Grude <axel.grude@gmail.com>", recipients=["TB Daily 67 <thunderbirddaily67@gmail.com>"], subject="Filtaquilla attachment test - LARGE B - 17", date="2025-05-09T08:05:00.000Z", size=1760456, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.877 [2 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:45.882 [5 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Axel Grude <axel.grude@gmail.com>", to="TB Daily 67 <thunderbirddaily67@gmail.com>", subject="Filtaquilla attachment test - LARGE B - 17", date="9/5/2025, 09:05:00" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.447 [565 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=102, type=number, count=11, time=1796479486445 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.448 [1 ms]   
 previewFromApi() Loading message id: 102... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.457 [9 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=102, type=number, time=1796479486456 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.457 [0 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Axel Grude <axel.grude@gmail.com>", recipients=["TB Daily 67 <thunderbirddaily67@gmail.com>"], subject="[quickFilters] test - subject edited", date="2022-12-24T13:44:39.000Z", size=11212, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.458 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.460 [2 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Axel Grude <axel.grude@gmail.com>", to="TB Daily 67 <thunderbirddaily67@gmail.com>", subject="[quickFilters] test - subject edited", date="24/12/2022, 13:44:39" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.954 [494 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=99, type=number, count=11, time=1796479486951 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.955 [1 ms]   
 previewFromApi() Loading message id: 99... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.964 [9 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=99, type=number, time=1796479486964 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.965 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Thunderbird Daily <thunderbirddaily67@gmail.com>", recipients=["Axel Grude <axel.grude@gmail.com>"], subject="[quickFilters] test - subject edited", date="2026-03-29T21:05:49.000Z", size=11579, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.965 [0 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:46.967 [2 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Thunderbird Daily <thunderbirddaily67@gmail.com>", to="Axel Grude <axel.grude@gmail.com>", subject="[quickFilters] test - subject edited", date="29/3/2026, 22:05:49" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.467 [500 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=101, type=number, count=11, time=1796479487464 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.468 [1 ms]   
 previewFromApi() Loading message id: 101... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.477 [9 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=101, type=number, time=1796479487476 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.479 [2 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Thunderbird Daily <thunderbirddaily67@gmail.com>", recipients=["Axel Grude <axel.grude@gmail.com>"], subject="[quickFilters] test - subject edited", date="2024-06-06T14:30:19.000Z", size=19622, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.481 [2 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.483 [2 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Thunderbird Daily <thunderbirddaily67@gmail.com>", to="Axel Grude <axel.grude@gmail.com>", subject="[quickFilters] test - subject edited", date="6/6/2024, 15:30:19" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.945 [462 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=100, type=number, count=11, time=1796479487940 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.947 [2 ms]   
 previewFromApi() Loading message id: 100... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.964 [17 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=100, type=number, time=1796479487963 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.964 [0 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Thunderbird Daily <thunderbirddaily67@gmail.com>", recipients=["Axel Grude <axel.grude@gmail.com>"], subject="[quickFilters] test - subject edited test 2", date="2024-06-06T14:31:00.000Z", size=8272, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.964 [0 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:47.967 [3 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Thunderbird Daily <thunderbirddaily67@gmail.com>", to="Axel Grude <axel.grude@gmail.com>", subject="[quickFilters] test - subject edited test 2", date="6/6/2024, 15:31:00" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.416 [1449 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=101, type=number, count=11, time=1796479489413 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.417 [1 ms]   
 previewFromApi() Loading message id: 101... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.425 [8 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=101, type=number, time=1796479489424 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.426 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Thunderbird Daily <thunderbirddaily67@gmail.com>", recipients=["Axel Grude <axel.grude@gmail.com>"], subject="[quickFilters] test - subject edited", date="2024-06-06T14:30:19.000Z", size=19622, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.426 [0 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.427 [1 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Thunderbird Daily <thunderbirddaily67@gmail.com>", to="Axel Grude <axel.grude@gmail.com>", subject="[quickFilters] test - subject edited", date="6/6/2024, 15:30:19" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.624 [197 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=99, type=number, count=11, time=1796479489622 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.626 [2 ms]   
 previewFromApi() Loading message id: 99... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.637 [11 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=99, type=number, time=1796479489637 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.638 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Thunderbird Daily <thunderbirddaily67@gmail.com>", recipients=["Axel Grude <axel.grude@gmail.com>"], subject="[quickFilters] test - subject edited", date="2026-03-29T21:05:49.000Z", size=11579, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.639 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.640 [1 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Thunderbird Daily <thunderbirddaily67@gmail.com>", to="Axel Grude <axel.grude@gmail.com>", subject="[quickFilters] test - subject edited", date="29/3/2026, 22:05:49" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.817 [177 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=102, type=number, count=11, time=1796479489815 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.818 [1 ms]   
 previewFromApi() Loading message id: 102... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.828 [10 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=102, type=number, time=1796479489826 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.829 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Axel Grude <axel.grude@gmail.com>", recipients=["TB Daily 67 <thunderbirddaily67@gmail.com>"], subject="[quickFilters] test - subject edited", date="2022-12-24T13:44:39.000Z", size=11212, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.830 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:49.833 [3 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Axel Grude <axel.grude@gmail.com>", to="TB Daily 67 <thunderbirddaily67@gmail.com>", subject="[quickFilters] test - subject edited", date="24/12/2022, 13:44:39" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.11 [178 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=106, type=number, count=11, time=1796479490009 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.12 [1 ms]   
 previewFromApi() Loading message id: 106... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.21 [9 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=106, type=number, time=1796479490020 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.21 [0 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Axel Grude <axel.grude@gmail.com>", recipients=["TB Daily 67 <thunderbirddaily67@gmail.com>"], subject="Filtaquilla attachment test - LARGE B - 17", date="2025-05-09T08:05:00.000Z", size=1760456, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.22 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.25 [3 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Axel Grude <axel.grude@gmail.com>", to="TB Daily 67 <thunderbirddaily67@gmail.com>", subject="Filtaquilla attachment test - LARGE B - 17", date="9/5/2025, 09:05:00" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.199 [174 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=107, type=number, count=11, time=1796479490197 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.201 [2 ms]   
 previewFromApi() Loading message id: 107... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.208 [7 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=107, type=number, time=1796479490207 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.209 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Axel Grude <axel.grude@gmail.com>", recipients=["TB Daily 67 <thunderbirddaily67@gmail.com>"], subject="Filtaquilla attachment test - LARGE A - 17", date="2025-05-09T08:04:49.000Z", size=1464465, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.210 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.212 [2 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Axel Grude <axel.grude@gmail.com>", to="TB Daily 67 <thunderbirddaily67@gmail.com>", subject="Filtaquilla attachment test - LARGE A - 17", date="9/5/2025, 09:04:49" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.385 [173 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=104, type=number, count=11, time=1796479490383 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.386 [1 ms]   
 previewFromApi() Loading message id: 104... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.396 [10 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=104, type=number, time=1796479490395 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.397 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="\"Per conto di: sdi12@pec.fatturapa.it\" <posta-certificata@legalmail.it>", recipients=["emainformatica_fatture@pec.net"], subject="POSTA CERTIFICATA: Invio File 14628336056", date="2025-05-08T12:05:10.000Z", size=273842, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.398 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.401 [3 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="\"Per conto di: sdi12@pec.fatturapa.it\" <posta-certificata@legalmail.it>", to="emainformatica_fatture@pec.net", subject="POSTA CERTIFICATA: Invio File 14628336056", date="8/5/2025, 13:05:10" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.573 [172 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=103, type=number, count=11, time=1796479490571 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.574 [1 ms]   
 previewFromApi() Loading message id: 103... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.582 [8 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=103, type=number, time=1796479490581 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.583 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="\"Per conto di: sdi12@pec.fatturapa.it\" <posta-certificata@legalmail.it>", recipients=["emainformatica_fatture@pec.net"], subject="POSTA CERTIFICATA: Invio File 14628336056", date="2025-05-08T12:05:09.000Z", size=256344, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.584 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.587 [3 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="\"Per conto di: sdi12@pec.fatturapa.it\" <posta-certificata@legalmail.it>", to="emainformatica_fatture@pec.net", subject="POSTA CERTIFICATA: Invio File 14628336056", date="8/5/2025, 13:05:09" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.780 [193 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=105, type=number, count=11, time=1796479490778 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.781 [1 ms]   
 previewFromApi() Loading message id: 105... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.788 [7 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=105, type=number, time=1796479490788 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.789 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Douglas Moore <mooredj19@gmail.com>", recipients=["Axel Grude <axel.grude@gmail.com>"], subject="[SmartTemplates] [Technical] (4.7) Common doesn't work", date="2024-11-01T17:50:56.000Z", size=212609, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.790 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.793 [3 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Douglas Moore <mooredj19@gmail.com>", to="Axel Grude <axel.grude@gmail.com>", subject="[SmartTemplates] [Technical] (4.7) Common doesn't work", date="1/11/2024, 17:50:56" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.986 [193 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=98, type=number, count=11, time=1796479490984 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.986 [0 ms]   
 previewFromApi() Loading message id: 98... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.993 [7 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=98, type=number, time=1796479490993 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.994 [1 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Thunderbird Daily-Addons <thunderbirddaily@gmail.com>", recipients=["thunderbirddaily67@gmail.com"], subject="Fwd: [quickFilters] issue 80: forward mail with attachment. 6", date="2022-02-27T17:53:49.000Z", size=115309, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.995 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:50.995 [0 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Thunderbird Daily-Addons <thunderbirddaily@gmail.com>", to="thunderbirddaily67@gmail.com", subject="Fwd: [quickFilters] issue 80: forward mail with attachment. 6", date="27/2/2022, 17:53:49" assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:51.170 [175 ms]   
 Preview trying MailExtension API: request=assistant_6b1419ae, apiId=108, type=number, count=11, time=1796479491167 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:51.172 [2 ms]   
 previewFromApi() Loading message id: 108... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:51.183 [11 ms]   
 Preview lookup succeeded: request=assistant_6b1419ae, apiId=108, type=number, time=1796479491182 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:51.185 [2 ms]   
 Preview API fields: request=assistant_6b1419ae, author="Tb daily 67 <thunderbirddaily67@gmail.com>", recipients=["thunderbirddaily67 <thunderbirddaily67@gmail.com>"], subject="[filtaquilla/saveas] Кассовый чек от ООО, \"Лабиринт.РУ\" 07.08.2021", date="2021-08-12T11:48:59.000Z", size=6011487, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:51.186 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:4:51.187 [1 ms]   
 Preview rendered fields: request=assistant_6b1419ae, from="Tb daily 67 <thunderbirddaily67@gmail.com>", to="thunderbirddaily67 <thunderbirddaily67@gmail.com>", subject="[filtaquilla/saveas] Кассовый чек от ООО, \"Лабиринт.РУ\" 07.08.2021", date="12/8/2021, 12:48:59" assistant-util.js:61:13
quickFilters API resolveAssistant(assistant_6b1419ae) called with result: success, params: [object Object] qFilters-utils.js:1066:13
quickFilters API Resolving assistant_6b1419ae with Result: 
Object { result: "success", params: {…} }
qFilters-utils.js:1066:13
quickFilters {BUILDFILTER} 14:4:54.374  [58537 ms]   
 buildFilter() called with params:  
Object { sourceFolder: XPCWrappedNative_NoHelper, targetFolder: XPCWrappedNative_NoHelper, messageList: (11) […], messageDb: XPCWrappedNative_NoHelper, filterAction: 16, matchingFilters: [], filtersList: XPCWrappedNative_NoHelper, mergeFilterIndex: -1, emailAddress: "thunderbirddaily67@gmail.com", ccAddress: "", … }
qFilters-utils.js:1093:13
quickFilters {BUILDFILTER} 14:4:54.376  [2 ms]   
 Using template: quickFilterCustomTemplate: Nach Domain qFilters-utils.js:1093:13
quickFilters {BUILDFILTER} 14:4:54.376  [0 ms]   
 11 custom Template Filters found qFilters-utils.js:1093:13
quickFilters 14:4:54.376  [0 ms]   
 getIdentityMailAddresses() qFilters-utils.js:971:13
quickFilters 14:4:54.376  [0 ms]   
 getIdentityMailAddresses() found account without identities: account7 qFilters-utils.js:971:13
quickFilters 14:4:54.377  [1 ms]   
 getIdentityMailAddresses() found account without identities: account2 qFilters-utils.js:971:13
quickFilters {DEFAULT} 14:4:54.377  [0 ms]   
 getIdentityMailAddresses - retrieved 2 Addresses qFilters-utils.js:1093:13
quickFilters {BUILDFILTER} 14:4:54.377  [0 ms]   
 build name for filter action: 16 qFilters-utils.js:1093:13
quickFilters {BUILDFILTER} 14:4:54.377  [0 ms]   
 Applying filter template: custom qFilters-utils.js:1093:13
quickFilters 14:4:54.377  [0 ms]   
 slideAlert(Creating Custom Filter from quickFilterCustomTemplate: Nach Domain..., quickFilters) qFilters-utils.js:971:13
=========================
BACKGROUND LISTENER received: slideAlert
========================= qFi-background.js:998:15
quickFilters 14:4:54.380  [3 ms]   
 Mailer has no manners, trying to decode string: Tb daily 67 <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.380  [0 ms]   
 ...decoded string: Tb daily 67 <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.381  [1 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.381  [0 ms]   
 Mailer has no manners, trying to decode string: Tb daily 67 <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.382  [1 ms]   
 ...decoded string: Tb daily 67 <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.382  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.382  [0 ms]   
 Mailer has no manners, trying to decode string: Tb daily 67 <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.382  [0 ms]   
 ...decoded string: Tb daily 67 <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.383  [1 ms]   
 Custom Template: omitting own Email Address or Part thereOf: thunderbirddaily67@gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.388  [5 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily-Addons <thunderbirddaily@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.388  [0 ms]   
 ...decoded string: Thunderbird Daily-Addons <thunderbirddaily@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.388  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.388  [0 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily-Addons <thunderbirddaily@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.388  [0 ms]   
 ...decoded string: Thunderbird Daily-Addons <thunderbirddaily@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.389  [1 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.389  [0 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily-Addons <thunderbirddaily@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.389  [0 ms]   
 ...decoded string: Thunderbird Daily-Addons <thunderbirddaily@gmail.com> qFilters-utils.js:971:13
Appending search term: from,contains,thunderbirddaily@gmail.com qFilters-utils.js:1066:13
quickFilters 14:4:54.393  [4 ms]   
 Mailer has no manners, trying to decode string: Douglas Moore <mooredj19@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.394  [1 ms]   
 ...decoded string: Douglas Moore <mooredj19@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.394  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.394  [0 ms]   
 Mailer has no manners, trying to decode string: Douglas Moore <mooredj19@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.394  [0 ms]   
 ...decoded string: Douglas Moore <mooredj19@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.394  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.394  [0 ms]   
 Mailer has no manners, trying to decode string: Douglas Moore <mooredj19@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.394  [0 ms]   
 ...decoded string: Douglas Moore <mooredj19@gmail.com> qFilters-utils.js:971:13
Appending search term: from,contains,mooredj19@gmail.com qFilters-utils.js:1066:13
quickFilters 14:4:54.461  [67 ms]   
 Mailer has no manners, trying to decode string: sdi12@pec.fatturapa.it qFilters-utils.js:971:13
quickFilters 14:4:54.461  [0 ms]   
 ...decoded string: sdi12@pec.fatturapa.it qFilters-utils.js:971:13
Appending search term: from,contains,pec.fatturapa.it qFilters-utils.js:1066:13
quickFilters 14:4:54.462  [1 ms]   
 Mailer has no manners, trying to decode string: sdi12@pec.fatturapa.it qFilters-utils.js:971:13
quickFilters 14:4:54.462  [0 ms]   
 ...decoded string: sdi12@pec.fatturapa.it qFilters-utils.js:971:13
Appending search term: to,contains,pec.fatturapa.it qFilters-utils.js:1066:13
quickFilters 14:4:54.466  [4 ms]   
 Mailer has no manners, trying to decode string: sdi12@pec.fatturapa.it qFilters-utils.js:971:13
quickFilters 14:4:54.466  [0 ms]   
 ...decoded string: sdi12@pec.fatturapa.it qFilters-utils.js:971:13
Appending search term: from,contains,sdi12@pec.fatturapa.it qFilters-utils.js:1066:13
quickFilters 14:4:54.488  [22 ms]   
 Mailer has no manners, trying to decode string: "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> qFilters-utils.js:971:13
quickFilters 14:4:54.489  [1 ms]   
 ...decoded string: "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> qFilters-utils.js:971:13
Appending search term: from,contains,legalmail.it qFilters-utils.js:1066:13
quickFilters 14:4:54.490  [1 ms]   
 Mailer has no manners, trying to decode string: "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> qFilters-utils.js:971:13
quickFilters 14:4:54.490  [0 ms]   
 ...decoded string: "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> qFilters-utils.js:971:13
Appending search term: to,contains,legalmail.it qFilters-utils.js:1066:13
quickFilters 14:4:54.491  [1 ms]   
 Mailer has no manners, trying to decode string: "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> qFilters-utils.js:971:13
quickFilters 14:4:54.491  [0 ms]   
 ...decoded string: "Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it> qFilters-utils.js:971:13
Appending search term: from,contains,posta-certificata@legalmail.it qFilters-utils.js:1066:13
quickFilters 14:4:54.508  [17 ms]   
 Mailer has no manners, trying to decode string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.508  [0 ms]   
 ...decoded string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.509  [1 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.509  [0 ms]   
 Mailer has no manners, trying to decode string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.509  [0 ms]   
 ...decoded string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.509  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.509  [0 ms]   
 Mailer has no manners, trying to decode string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.509  [0 ms]   
 ...decoded string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
Appending search term: from,contains,axel.grude@gmail.com qFilters-utils.js:1066:13
quickFilters 14:4:54.516  [7 ms]   
 Mailer has no manners, trying to decode string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.516  [0 ms]   
 ...decoded string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.517  [1 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.517  [0 ms]   
 Mailer has no manners, trying to decode string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.517  [0 ms]   
 ...decoded string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.517  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.517  [0 ms]   
 Mailer has no manners, trying to decode string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.517  [0 ms]   
 ...decoded string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.518  [1 ms]   
 Custom Template - omitting duplicate term: from,contains,axel.grude@gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.580  [62 ms]   
 Mailer has no manners, trying to decode string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.580  [0 ms]   
 ...decoded string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.581  [1 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.581  [0 ms]   
 Mailer has no manners, trying to decode string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.581  [0 ms]   
 ...decoded string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.582  [1 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.585  [3 ms]   
 Mailer has no manners, trying to decode string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.585  [0 ms]   
 ...decoded string: Axel Grude <axel.grude@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.587  [2 ms]   
 Custom Template - omitting duplicate term: from,contains,axel.grude@gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.597  [10 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.597  [0 ms]   
 ...decoded string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.597  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.597  [0 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.597  [0 ms]   
 ...decoded string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.597  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.597  [0 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.597  [0 ms]   
 ...decoded string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.598  [1 ms]   
 Custom Template: omitting own Email Address or Part thereOf: thunderbirddaily67@gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.600  [2 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.600  [0 ms]   
 ...decoded string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.600  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.600  [0 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.600  [0 ms]   
 ...decoded string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.601  [1 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.601  [0 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.602  [1 ms]   
 ...decoded string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.602  [0 ms]   
 Custom Template: omitting own Email Address or Part thereOf: thunderbirddaily67@gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.605  [3 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.605  [0 ms]   
 ...decoded string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.605  [0 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.605  [0 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.605  [0 ms]   
 ...decoded string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.606  [1 ms]   
 Custom Template: omitting own Email Domain: gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.606  [0 ms]   
 Mailer has no manners, trying to decode string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.606  [0 ms]   
 ...decoded string: Thunderbird Daily <thunderbirddaily67@gmail.com> qFilters-utils.js:971:13
quickFilters 14:4:54.606  [0 ms]   
 Custom Template: omitting own Email Address or Part thereOf: thunderbirddaily67@gmail.com qFilters-utils.js:971:13
quickFilters 14:4:54.607  [1 ms]   
 Adding new Filter 'thunderbirddaily 67 » quickfilters » issue 327 » to-imap - gmail.com - thunderbirddaily67@gmail.com - thunderbirddaily@gmail.com - mooredj19@gmail.com - pec.fatturapa.it - sdi12@pec.fatturapa.it - legalmail.it - posta-certificata@legalmail.it - axel.grude@gmail.com' for email thunderbirddaily67@gmail.com: current filter list has: 11 items qFilters-utils.js:971:13
FiltaQuilla [logTime init]
 fq_FilterEditor.js - start... filtaquilla-util.js:254:13
FiltaQuilla 14:4:54.724  [2 ms]   
 fq_FilterEditor.js - Finished. filtaquilla-util.js:254:13
quickFilters [logTime init]
 qFilters-filterEditor.js - finished. qFilters-utils.js:971:13
=========================
BACKGROUND LISTENER received: getAssistantMode
========================= qFi-background.js:998:15
=========================
BACKGROUND LISTENER received: getLicenseInfo
========================= qFi-background.js:998:15
=========================
BACKGROUND LISTENER received: getPlatformInfo
========================= qFi-background.js:998:15
=========================
BACKGROUND LISTENER received: getBrowserInfo
========================= qFi-background.js:998:15
=========================
BACKGROUND LISTENER received: getAddonInfo
========================= qFi-background.js:998:15
quickFilters {NOTIFICATIONS} 14:4:55.245  [52 ms]   
 
Object { platformInfo: {…}, browserInfo: {…}, addonInfo: {…} }
qFilters-utils.js:1093:13
 quickFilters.Init()  
Object { assistantActive: true, browserInfo: {…} }
qFilters-utils.js:1066:13
quickFilters 14:4:55.246  [1 ms]   
 quickFilters.loadEditor() qFilters-utils.js:971:13
quickFilters 14:4:55.347  [101 ms]   
 No arguments for highlighting duplicates. qFilters-utils.js:971:13
quickFilters 14:4:55.347  [0 ms]   
 quickFilters.FilterEditor.showTitle() - filterName = thunderbirddaily 67 » quickfilters » issue 327 » to-imap - gmail.com - thunderbirddaily67@gmail.com - thunderbirddaily@gmail.com - mooredj19@gmail.com - pec.fatturapa.it - sdi12@pec.fatturapa.it - legalmail.it - posta-certificata@legalmail.it - axel.grude@gmail.com qFilters-utils.js:971:13
quickFilters 14:5:3.341  [7994 ms]   
 quickFilters.unloadEditor() qFilters-utils.js:971:13
quickFilters {CREATEFILTER.EXEC} 14:5:3.351  [8744 ms]   
 createFilterQuickFilterExec() returns 1 (success) qFilters-utils.js:1093:13
quickFilters 14:5:3.351  [0 ms]   
 createQuickFilter() lock released. qFilters-utils.js:971:13
quickFilters {CREATEFILTER} 14:5:3.351  [0 ms]   
 startFilterAssistant() - [2] current template after createQuickFilter(): "quickFilterCustomTemplate: Nach Domain" 1 qFilters-utils.js:1093:13
This site appears to use a scroll-linked positioning effect. This may not work well with asynchronous panning; see https://firefox-source-docs.mozilla.org/performance/scroll-linked_effects.html for further details and to join the discussion on related tools and features! index.html
