## Review

- PASS for preserving all selected records in the folder-tree copy from IMAP to Local Folders: 11 dropped URIs reach the worker, convert to 11 distinct numeric API IDs, and reach the HTML assistant as 11 preview entries.
- The two invoice records sharing Message-ID convert to distinct API IDs 103 and 104. This confirms that header refresh no longer replaces both records with one header in this test.
- The screenshot shows the first preview populated through the MailExtension API with a count of 1 / 11. The log confirms that this preview resolves to the Local Folders destination. Rendering each of the other ten previews is not captured in this log.
- This test uses copy (`filterAction: 16`); it does not establish move behavior, the captured-metadata fallback, or the 10-second timeout path.

## Original test notes and console output

Retested with pre41:

quickFilters {EVENTS,MSGMOVE} 14:0:20.244  [15520 ms]   
 onFolderTreeViewDrop
target = qi327 qFilters-utils.js:1093:13
quickFilters {DND} 14:0:20.244  [0 ms]   
 onDrop: 11 messageUris to mailbox://nobody@Local%20Folders/testLocal/qi327 qFilters-utils.js:1093:13
quickFilters {DND} 14:0:20.244  [0 ms]   
 quickFilters.Util.createMessageIdArray: target = undefined qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.245  [1 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#16
  target folder=qi327
  message Id=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.245  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#13
  target folder=qi327
  message Id=72ff8048-386e-49b3-8790-cad641c2e024@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.245  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#15
  target folder=qi327
  message Id=a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.246  [1 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#14
  target folder=qi327
  message Id=5b478494-f36c-415f-84ef-49b075ef575c@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited test 2
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.246  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#12
  target folder=qi327
  message Id=edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com
  author=Thunderbird Daily-Addons <thunderbirddaily@gmail.com>
  subject=Fwd: [quickFilters] issue 80: forward mail with attachment. 6
  recipients=thunderbirddaily67@gmail.com
  filterAction=--
  cc=
  bcc=
  author=Thunderbird Daily-Addons <thunderbirddaily@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.246  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#19
  target folder=qi327
  message Id=395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com
  author=Douglas Moore <mooredj19@gmail.com>
  subject=[SmartTemplates] [Technical] (4.7) Common doesn't work
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Douglas Moore <mooredj19@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.246  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#17
  target folder=qi327
  message Id=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
  subject=POSTA CERTIFICATA: Invio File 14628336056
  recipients=emainformatica_fatture@pec.net
  filterAction=--
  cc=
  bcc=
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.246  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#18
  target folder=qi327
  message Id=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
  subject=POSTA CERTIFICATA: Invio File 14628336056
  recipients=emainformatica_fatture@pec.net
  filterAction=--
  cc=
  bcc=
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.247  [1 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#21
  target folder=qi327
  message Id=49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=Filtaquilla attachment test - LARGE A - 17
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.247  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#20
  target folder=qi327
  message Id=e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=Filtaquilla attachment test - LARGE B - 17
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.248  [1 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#22
  target folder=qi327
  message Id=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
  subject=[filtaquilla/saveas] Кассовый чек от ООО, "Лабиринт.РУ" 07.08.2021
  recipients=thunderbirddaily67 <thunderbirddaily67@gmail.com>
  filterAction=--
  cc=
  bcc=
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters 14:0:20.248  [0 ms]   
 Drop event detected! qFilters-utils.js:971:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.269  [21 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.279  [10 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.324  [45 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.342  [18 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.344  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.345  [1 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.345  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.345  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.348  [3 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.350  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.353  [3 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.368  [15 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.383  [15 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 14:0:20.466  [83 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.472  [6 ms]   
 startFilterAssistant() - [1] current template - before assistant: "quickFilterCustomTemplate: Nach Domain" qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.EXEC} 14:0:20.472  [0 ms]   
 createFilterQuickFilterExec() start 
Object { sourceFolder: XPCWrappedNative_NoHelper, targetFolder: XPCWrappedNative_NoHelper, messageList: (11) […], filterAction: 16, filterActionExt: null, isMsgContext: false, context: "onTreeviewDrop" }
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.473  [1 ms]   
 Message(
  sourceFolder=issue 327
  target folder=qi327
  message Id=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=16
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.473  [0 ms]   
 folders: qi327, issue 327 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.474  [1 ms]   
 cloning header[0] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.474  [0 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.474  [0 ms]   
 Message(
  [qi327] restore messageList[0] Id =750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  target folder=qi327
  message Id=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.474  [0 ms]   
 cloned header[0] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.474  [0 ms]   
 cloning header[1] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.475  [1 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.475  [0 ms]   
 Message(
  [qi327] restore messageList[1] Id =72ff8048-386e-49b3-8790-cad641c2e024@gmail.com
  target folder=qi327
  message Id=72ff8048-386e-49b3-8790-cad641c2e024@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.475  [0 ms]   
 cloned header[1] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.475  [0 ms]   
 cloning header[2] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.475  [0 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.475  [0 ms]   
 Message(
  [qi327] restore messageList[2] Id =a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com
  target folder=qi327
  message Id=a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.475  [0 ms]   
 cloned header[2] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.475  [0 ms]   
 cloning header[3] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.476  [1 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.476  [0 ms]   
 Message(
  [qi327] restore messageList[3] Id =5b478494-f36c-415f-84ef-49b075ef575c@gmail.com
  target folder=qi327
  message Id=5b478494-f36c-415f-84ef-49b075ef575c@gmail.com
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
  subject=[quickFilters] test - subject edited test 2
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Thunderbird Daily <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.476  [0 ms]   
 cloned header[3] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.476  [0 ms]   
 cloning header[4] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.476  [0 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.477  [1 ms]   
 Message(
  [qi327] restore messageList[4] Id =edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com
  target folder=qi327
  message Id=edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com
  author=Thunderbird Daily-Addons <thunderbirddaily@gmail.com>
  subject=Fwd: [quickFilters] issue 80: forward mail with attachment. 6
  recipients=thunderbirddaily67@gmail.com
  filterAction=
  cc=
  bcc=
  author=Thunderbird Daily-Addons <thunderbirddaily@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.477  [0 ms]   
 cloned header[4] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.477  [0 ms]   
 cloning header[5] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.477  [0 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.477  [0 ms]   
 Message(
  [qi327] restore messageList[5] Id =395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com
  target folder=qi327
  message Id=395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com
  author=Douglas Moore <mooredj19@gmail.com>
  subject=[SmartTemplates] [Technical] (4.7) Common doesn't work
  recipients=Axel Grude <axel.grude@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Douglas Moore <mooredj19@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.477  [0 ms]   
 cloned header[5] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.477  [0 ms]   
 cloning header[6] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.477  [0 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.477  [0 ms]   
 Message(
  [qi327] restore messageList[6] Id =3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  target folder=qi327
  message Id=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
  subject=POSTA CERTIFICATA: Invio File 14628336056
  recipients=emainformatica_fatture@pec.net
  filterAction=
  cc=
  bcc=
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.477  [0 ms]   
 cloned header[6] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.477  [0 ms]   
 cloning header[7] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.477  [0 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.477  [0 ms]   
 Message(
  [qi327] restore messageList[7] Id =3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  target folder=qi327
  message Id=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
  subject=POSTA CERTIFICATA: Invio File 14628336056
  recipients=emainformatica_fatture@pec.net
  filterAction=
  cc=
  bcc=
  author="Per conto di: sdi12@pec.fatturapa.it" <posta-certificata@legalmail.it>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.478  [1 ms]   
 cloned header[7] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.478  [0 ms]   
 cloning header[8] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.478  [0 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.478  [0 ms]   
 Message(
  [qi327] restore messageList[8] Id =49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com
  target folder=qi327
  message Id=49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=Filtaquilla attachment test - LARGE A - 17
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.478  [0 ms]   
 cloned header[8] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.478  [0 ms]   
 cloning header[9] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.478  [0 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.478  [0 ms]   
 Message(
  [qi327] restore messageList[9] Id =e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com
  target folder=qi327
  message Id=e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=Filtaquilla attachment test - LARGE B - 17
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.478  [0 ms]   
 cloned header[9] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.478  [0 ms]   
 cloning header[10] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.479  [1 ms]   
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
quickFilters {CREATEFILTER} 14:0:20.479  [0 ms]   
 Message(
  [qi327] restore messageList[10] Id =a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com
  target folder=qi327
  message Id=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
  subject=[filtaquilla/saveas] Кассовый чек от ООО, "Лабиринт.РУ" 07.08.2021
  recipients=thunderbirddaily67 <thunderbirddaily67@gmail.com>
  filterAction=
  cc=
  bcc=
  author=Tb daily 67 <thunderbirddaily67@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 14:0:20.479  [0 ms]   
 cloned header[10] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.479  [0 ms]   
  Starting source folder validation for issue 327
 current template: "quickFilterCustomTemplate: Nach Domain"
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.479  [0 ms]   
 Validation passed: server of sourceFolder issue 327 can have filters qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.595  [116 ms]   
 messageList.length = 11 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.595  [0 ms]   
 got msg; messageKey=38 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.595  [0 ms]   
 Message(
  messageKey=38
  target folder=qi327
  message Id=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=16
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.596  [1 ms]   
 parsing msg header... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.596  [0 ms]   
 emailAddress = axel.grude@gmail.com, ccAddress = N/A, bccAddress = N/A qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.597  [1 ms]   
 message header parsed. qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 14:0:20.597  [0 ms]   
 previewText=(empty) qFilters-utils.js:1093:13
HTML Assistant Request Id: assistant_6b1418f4 qFilters-utils.js:1066:13
quickFilters {ASSISTANT.MSG} 14:0:20.601  [4 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=102, type=number, headerId=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com, time=1796479220601 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.603  [2 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=99, type=number, headerId=72ff8048-386e-49b3-8790-cad641c2e024@gmail.com, time=1796479220603 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.604  [1 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=101, type=number, headerId=a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com, time=1796479220604 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.607  [3 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=100, type=number, headerId=5b478494-f36c-415f-84ef-49b075ef575c@gmail.com, time=1796479220607 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.609  [2 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=98, type=number, headerId=edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com, time=1796479220609 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.611  [2 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=105, type=number, headerId=395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com, time=1796479220611 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.613  [2 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=103, type=number, headerId=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it, time=1796479220613 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.614  [1 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=104, type=number, headerId=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it, time=1796479220614 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.615  [1 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=107, type=number, headerId=49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com, time=1796479220615 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.617  [2 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=106, type=number, headerId=e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com, time=1796479220617 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 14:0:20.618  [1 ms]   
 Preview conversion: request=assistant_6b1418f4, apiId=108, type=number, headerId=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com, time=1796479220618 qFilters-utils.js:1093:13
quickFilters {BUILDFILTER} 14:0:20.619  [1 ms]   
 Calling background with function: quickFiltersAssistant
Current template: "quickFilterCustomTemplate: Nach Domain" 
Object { func: "quickFiltersAssistant", context: "onTreeviewDrop", preview: {…}, requestId: "assistant_6b1418f4", selectedApiMessages: (11) […], movePreview: null, filterAction: 16, filterActionExt: null, sourceFolder: {…}, targetFolder: {…} }
qFilters-utils.js:1093:13
=========================
BACKGROUND LISTENER received: quickFiltersAssistant
========================= qFi-background.js:998:15
quickFilters 14:0:20.622  [3 ms]   
 displayAssistant()
context=onTreeviewDrop
requestId=assistant_6b1418f4 qFilters-utils.js:971:13
quickFilters 14:0:20.623  [1 ms]   
 assistantURL=moz-extension://e25051b7-7b75-4282-8032-c438e8d1a5da/html/filterAssistant.html qFilters-utils.js:971:13
quickFilters 14:0:20.624  [1 ms]   
 url=moz-extension://e25051b7-7b75-4282-8032-c438e8d1a5da/html/filterAssistant.html qFilters-utils.js:971:13
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157
quickFilters 14:0:20.626  [2 ms]   
 FiltersAPI.getFilters(imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327) qFilters-utils.js:971:13
quickFilters 14:0:20.626  [0 ms]   
 found 86 filters for server[server1] thunderbirddaily 67. Iterating... qFilters-utils.js:971:13
Selected Mails from API: 
Array(11) [ {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, … ]
qFi-background.js:480:13
selectedFilters: undefined qFi-background.js:481:13
Key event not available on some keyboard layouts: key=“r” modifiers=“accel,alt” id=“” extensionPopup.xhtml
load event fired! filterAssistant.js:102:13
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157
quickFilters 14:0:21.364  [738 ms]   
 FiltersAPI.getFilters(mailbox://nobody@Local%20Folders) qFilters-utils.js:971:13
quickFilters 14:0:21.364  [0 ms]   
 found 11 filters for server[server2] Local Folders. Iterating... qFilters-utils.js:971:13
quickFilters {ASSISTANT.MSG} [logTime init]
 Preview trying MailExtension API: request=assistant_6b1418f4, apiId=102, type=number, count=11, time=1796479221367 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:0:21.369 [1 ms]   
 previewFromApi() Loading message id: 102... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:0:21.392 [23 ms]   
 Preview lookup succeeded: request=assistant_6b1418f4, apiId=102, type=number, time=1796479221391 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:0:21.393 [1 ms]   
 Preview API fields: request=assistant_6b1418f4, author="Axel Grude <axel.grude@gmail.com>", recipients=["TB Daily 67 <thunderbirddaily67@gmail.com>"], subject="[quickFilters] test - subject edited", date="2022-12-24T13:44:39.000Z", size=11212, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:0:21.401 [8 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 14:0:21.403 [2 ms]   
 Preview rendered fields: request=assistant_6b1418f4, from="Axel Grude <axel.grude@gmail.com>", to="TB Daily 67 <thunderbirddaily67@gmail.com>", subject="[quickFilters] test - subject edited", date="24/12/2022, 13:44:39" assistant-util.js:61:13
quickFilters 14:0:21.405 [2 ms]   
 selectTemplateItemTimer() assistant-util.js:42:13
