## Review

- The updated drop handler is active without a Thunderbird restart: all 11 dropped messages reach the worker.
- A second identity-loss point occurs in `refreshHeaders()`: it searches by Message-ID and replaces both invoice entries with the certified wrapper (message key 29). Both subsequently convert to API ID 71, so preview deduplication produces ten entries.
- Updated header refresh to look up the supplied folder and message key first, validating Message-ID before accepting that record. The previous Message-ID search remains a fallback when the precise record cannot be resolved.
- JavaScript syntax and simulated header-refresh checks passed, including distinct records sharing a Message-ID, key zero, secondary-folder lookup, and stale/missing key fallback. The revised code still requires a new build and an E2E retest.

## Original test notes and console output

retested with quickFilters-6.15.2pre40:

Message displayed in tab 1: POSTA CERTIFICATA: Invio File 14628336056 st-background.js:2123:15
Message displayed in tab 1: Fwd: [quickFilters] issue 80: forward mail with attachment. 6 st-background.js:2123:15
quickFilters {EVENTS,MSGMOVE} 13:42:30.205  [19363 ms]   
 onFolderTreeViewDrop
target = qi327 qFilters-utils.js:1093:13
quickFilters {DND} 13:42:30.205  [0 ms]   
 onDrop: 11 messageUris to mailbox://nobody@Local%20Folders/testLocal/qi327 qFilters-utils.js:1093:13
quickFilters {DND} 13:42:30.205  [0 ms]   
 quickFilters.Util.createMessageIdArray: target = undefined qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.205  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#5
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
quickFilters {CREATEFILTER} 13:42:30.206  [1 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#2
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
quickFilters {CREATEFILTER} 13:42:30.206  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#4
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
quickFilters {CREATEFILTER} 13:42:30.206  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#3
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
quickFilters {CREATEFILTER} 13:42:30.206  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#1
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
quickFilters {CREATEFILTER} 13:42:30.207  [1 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#8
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
quickFilters {CREATEFILTER} 13:42:30.207  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#6
  target folder=qi327
  message Id=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it
  author=sdi12@pec.fatturapa.it
  subject=Invio File 14628336056
  recipients=emainformatica_fatture@pec.net
  filterAction=--
  cc=
  bcc=
  author=sdi12@pec.fatturapa.it
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.207  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#7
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
quickFilters {CREATEFILTER} 13:42:30.207  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#10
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
quickFilters {CREATEFILTER} 13:42:30.208  [1 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#9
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
quickFilters {CREATEFILTER} 13:42:30.208  [0 ms]   
 Message(
  Uri=imap-message://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327#11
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
quickFilters 13:42:30.208  [0 ms]   
 Drop event detected! qFilters-utils.js:971:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.226  [18 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.230  [4 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.246  [16 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.258  [12 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.260  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.260  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.260  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.260  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.262  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.270  [8 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.273  [3 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.278  [5 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.292  [14 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:42:30.328  [36 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.345  [17 ms]   
 startFilterAssistant() - [1] current template - before assistant: "quickFilterCustomTemplate: Nach Domain" qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.EXEC} 13:42:30.345  [0 ms]   
 createFilterQuickFilterExec() start 
Object { sourceFolder: XPCWrappedNative_NoHelper, targetFolder: XPCWrappedNative_NoHelper, messageList: (11) […], filterAction: 1, filterActionExt: null, isMsgContext: false, context: "onTreeviewDrop" }
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.346  [1 ms]   
 Message(
  sourceFolder=issue 327
  target folder=qi327
  message Id=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=1
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.346  [0 ms]   
 folders: qi327, issue 327 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.346  [0 ms]   
 cloning header[0] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.347  [1 ms]   
 COPIED     ***********************
 property messageId                 : 750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com - string
 property messageKey                : 27 - number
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
quickFilters {CREATEFILTER} 13:42:30.347  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.347  [0 ms]   
 cloned header[0] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.347  [0 ms]   
 cloning header[1] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.347  [0 ms]   
 COPIED     ***********************
 property messageId                 : 72ff8048-386e-49b3-8790-cad641c2e024@gmail.com - string
 property messageKey                : 24 - number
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
quickFilters {CREATEFILTER} 13:42:30.347  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.347  [0 ms]   
 cloned header[1] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.348  [1 ms]   
 cloning header[2] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.348  [0 ms]   
 COPIED     ***********************
 property messageId                 : a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com - string
 property messageKey                : 26 - number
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
quickFilters {CREATEFILTER} 13:42:30.348  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.348  [0 ms]   
 cloned header[2] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.348  [0 ms]   
 cloning header[3] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.348  [0 ms]   
 COPIED     ***********************
 property messageId                 : 5b478494-f36c-415f-84ef-49b075ef575c@gmail.com - string
 property messageKey                : 25 - number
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
quickFilters {CREATEFILTER} 13:42:30.348  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.348  [0 ms]   
 cloned header[3] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.348  [0 ms]   
 cloning header[4] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.349  [1 ms]   
 COPIED     ***********************
 property messageId                 : edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com - string
 property messageKey                : 23 - number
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
quickFilters {CREATEFILTER} 13:42:30.349  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.349  [0 ms]   
 cloned header[4] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.349  [0 ms]   
 cloning header[5] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.349  [0 ms]   
 COPIED     ***********************
 property messageId                 : 395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com - string
 property messageKey                : 30 - number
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
quickFilters {CREATEFILTER} 13:42:30.349  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.349  [0 ms]   
 cloned header[5] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.349  [0 ms]   
 cloning header[6] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [1 ms]   
 COPIED     ***********************
 property messageId                 : 3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it - string
 property messageKey                : 29 - number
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
quickFilters {CREATEFILTER} 13:42:30.350  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [0 ms]   
 cloned header[6] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [0 ms]   
 cloning header[7] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [0 ms]   
 COPIED     ***********************
 property messageId                 : 3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it - string
 property messageKey                : 29 - number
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
quickFilters {CREATEFILTER} 13:42:30.350  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [0 ms]   
 cloned header[7] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [0 ms]   
 cloning header[8] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [0 ms]   
 COPIED     ***********************
 property messageId                 : 49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com - string
 property messageKey                : 32 - number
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
quickFilters {CREATEFILTER} 13:42:30.350  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [0 ms]   
 cloned header[8] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [0 ms]   
 cloning header[9] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.350  [0 ms]   
 COPIED     ***********************
 property messageId                 : e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com - string
 property messageKey                : 31 - number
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
quickFilters {CREATEFILTER} 13:42:30.351  [1 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.351  [0 ms]   
 cloned header[9] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.351  [0 ms]   
 cloning header[10] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.351  [0 ms]   
 COPIED     ***********************
 property messageId                 : a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com - string
 property messageKey                : 33 - number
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
quickFilters {CREATEFILTER} 13:42:30.351  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:42:30.351  [0 ms]   
 cloned header[10] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.351  [0 ms]   
  Starting source folder validation for issue 327
 current template: "quickFilterCustomTemplate: Nach Domain"
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.351  [0 ms]   
 Validation passed: server of sourceFolder issue 327 can have filters qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.477  [126 ms]   
 messageList.length = 11 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.477  [0 ms]   
 got msg; messageKey=27 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.477  [0 ms]   
 Message(
  messageKey=27
  target folder=qi327
  message Id=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com
  author=Axel Grude <axel.grude@gmail.com>
  subject=[quickFilters] test - subject edited
  recipients=TB Daily 67 <thunderbirddaily67@gmail.com>
  filterAction=1
  cc=
  bcc=
  author=Axel Grude <axel.grude@gmail.com>
) qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.477  [0 ms]   
 parsing msg header... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.478  [1 ms]   
 emailAddress = axel.grude@gmail.com, ccAddress = N/A, bccAddress = N/A qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.478  [0 ms]   
 message header parsed. qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:42:30.478  [0 ms]   
 previewText=(empty) qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.478  [0 ms]   
 Checking Filter Addons » zombiekeys - youtube.com - noreply@youtube.com - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/zombiekeys qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.478  [0 ms]   
 Checking Filter Addons » quickfilters » issue 405 - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 405 qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.478  [0 ms]   
 Checking Filter Social » chatGPT - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Social/chatGPT qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.479  [1 ms]   
 Checking Filter Social » medium - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Social/medium qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.479  [0 ms]   
 Checking Filter BCCs keep this at top of filters +m - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/FiltaQuilla qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.480  [1 ms]   
 Checking Filter thorsten.brandau@brace.de » Junk - sbenzinger@ecv.de - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/qf-test qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.480  [0 ms]   
 Checking Filter Funders » Kickstarter » Adaptchula - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Software/EmsiSoft qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.480  [0 ms]   
 Checking Filter [Gmail] » sort Filters test - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/FiltaQuilla qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.480  [0 ms]   
 Checking Filter addons » quickfilters - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.480  [0 ms]   
 Checking Filter addons » quickFilters subject - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.480  [0 ms]   
 Checking Filter addons » quickfilters w. Reply-to - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.480  [0 ms]   
 Checking Filter quickFIlters - copy rule - issue 282 - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Develop qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.481  [1 ms]   
 Checking Filter Social Networks - Pinterest 1 - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Social/pinterest qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.481  [0 ms]   
 Checking Filter Social » google - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Social/google qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.481  [0 ms]   
 Checking Filter Social » pinterest - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Social/pinterest qFilters-utils.js:1093:13
quickFilters {MERGE.DETAIL} 13:42:30.481  [0 ms]   
 Checking Filter Software » Emsisoft - target folder = imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Software/EmsiSoft qFilters-utils.js:1093:13
HTML Assistant Request Id: assistant_6b1414c6 qFilters-utils.js:1066:13
quickFilters {ASSISTANT.MSG} 13:42:30.483  [2 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=69, type=number, headerId=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com, time=1796478150483 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.485  [2 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=66, type=number, headerId=72ff8048-386e-49b3-8790-cad641c2e024@gmail.com, time=1796478150485 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.486  [1 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=68, type=number, headerId=a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com, time=1796478150486 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.488  [2 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=67, type=number, headerId=5b478494-f36c-415f-84ef-49b075ef575c@gmail.com, time=1796478150488 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.489  [1 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=65, type=number, headerId=edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com, time=1796478150489 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.490  [1 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=72, type=number, headerId=395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com, time=1796478150490 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.492  [2 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=71, type=number, headerId=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it, time=1796478150492 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.493  [1 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=71, type=number, headerId=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it, time=1796478150493 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.494  [1 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=74, type=number, headerId=49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com, time=1796478150494 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.495  [1 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=73, type=number, headerId=e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com, time=1796478150495 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:42:30.497  [2 ms]   
 Preview conversion: request=assistant_6b1414c6, apiId=75, type=number, headerId=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com, time=1796478150497 qFilters-utils.js:1093:13
quickFilters {BUILDFILTER} 13:42:30.498  [1 ms]   
 Calling background with function: quickFiltersAssistant
Current template: "quickFilterCustomTemplate: Nach Domain" 
Object { func: "quickFiltersAssistant", context: "onTreeviewDrop", preview: {…}, requestId: "assistant_6b1414c6", selectedApiMessages: (10) […], movePreview: null, filterAction: 1, filterActionExt: null, sourceFolder: {…}, targetFolder: {…} }
qFilters-utils.js:1093:13
=========================
BACKGROUND LISTENER received: quickFiltersAssistant
========================= qFi-background.js:998:15
quickFilters 13:42:30.587  [89 ms]   
 displayAssistant()
context=onTreeviewDrop
requestId=assistant_6b1414c6 qFilters-utils.js:971:13
quickFilters 13:42:30.588  [1 ms]   
 assistantURL=moz-extension://e25051b7-7b75-4282-8032-c438e8d1a5da/html/filterAssistant.html qFilters-utils.js:971:13
quickFilters 13:42:30.588  [0 ms]   
 url=moz-extension://e25051b7-7b75-4282-8032-c438e8d1a5da/html/filterAssistant.html qFilters-utils.js:971:13
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157
quickFilters 13:42:30.649  [61 ms]   
 FiltersAPI.getFilters(imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327) qFilters-utils.js:971:13
quickFilters 13:42:30.649  [0 ms]   
 found 86 filters for server[server1] thunderbirddaily 67. Iterating... qFilters-utils.js:971:13
Selected Mails from API: 
Array(10) [ {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…} ]
qFi-background.js:480:13
selectedFilters: undefined qFi-background.js:481:13
load event fired! filterAssistant.js:102:13
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157
quickFilters 13:42:31.103  [454 ms]   
 FiltersAPI.getFilters(mailbox://nobody@Local%20Folders) qFilters-utils.js:971:13
quickFilters 13:42:31.103  [0 ms]   
 found 11 filters for server[server2] Local Folders. Iterating... qFilters-utils.js:971:13
quickFilters {ASSISTANT.MSG} [logTime init]
 Preview trying MailExtension API: request=assistant_6b1414c6, apiId=69, type=number, count=10, time=1796478151107 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:42:31.108 [1 ms]   
 previewFromApi() Loading message id: 69... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:42:31.125 [17 ms]   
 Preview lookup succeeded: request=assistant_6b1414c6, apiId=69, type=number, time=1796478151124 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:42:31.126 [1 ms]   
 Preview API fields: request=assistant_6b1414c6, author="Axel Grude <axel.grude@gmail.com>", recipients=["TB Daily 67 <thunderbirddaily67@gmail.com>"], subject="[quickFilters] test - subject edited", date="2022-12-24T13:44:39.000Z", size=11212, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:42:31.127 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:42:31.129 [2 ms]   
 Preview rendered fields: request=assistant_6b1414c6, from="Axel Grude <axel.grude@gmail.com>", to="TB Daily 67 <thunderbirddaily67@gmail.com>", subject="[quickFilters] test - subject edited", date="24/12/2022, 13:44:39" assistant-util.js:61:13
quickFilters 13:42:31.134 [5 ms]   
 selectTemplateItemTimer() assistant-util.js:42:13
