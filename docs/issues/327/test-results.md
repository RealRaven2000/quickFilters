Prerelease build 39 E2E Testing.

## Review of Test 2

- Folder-tree copy from IMAP to Local Folders reached the HTML assistant using destination headers. All ten worker entries converted to numeric API IDs, and the logged first preview lookup returned the Local Folders destination.
- The screenshot shows preview 10 / 10 populated, including the destination location and the label "Preview data from MailExtension API". The tester reports that all previews appeared populated via the API.
- The drop was logged at 13:05:43.927 and the worker started at 13:05:44.083, about 156 ms later. This exercised the completion-listener path rather than the 10-second timeout. The log does not show the number of move/copy completion callbacks; message-added notifications are a different event.
- A separate problem is visible: the drop contained 11 message URIs, but the worker received only 10 messages. The two messages with subjects "Invio File 14628336056" and "POSTA CERTIFICATA: Invio File 14628336056" share the same Message-ID. The listener's Set/Map keyed by Message-ID collapses them into one entry, so the preview count does not cover every dropped message.
- Still unverified by this test: move behavior with the source removed, IMAP-to-IMAP transfer, the captured-metadata fallback, and transfers exceeding the 10-second timeout.

## Original test notes and console output

Test 1:
moved 11 message without assistant active:

quickFilters {EVENTS,MSGMOVE} 13:4:19.921  [79572 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.48  [127 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.239  [191 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.749  [510 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.797  [48 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.798  [1 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.798  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.798  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.872  [74 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.900  [28 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.904  [4 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.918  [14 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.932  [14 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:4:20.989  [57 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13


Test 2: 
Copied same 10 message with assistant active to Local Folder (via folder tree)
All previews seem to be populated via API


quickFilters {EVENTS,MSGMOVE} 13:5:43.927  [7512 ms]   
 onFolderTreeViewDrop
target = qi327 qFilters-utils.js:1093:13
quickFilters {DND} 13:5:43.927  [0 ms]   
 onDrop: 11 messageUris to mailbox://nobody@Local%20Folders/testLocal/qi327 qFilters-utils.js:1093:13
quickFilters {DND} 13:5:43.928  [1 ms]   
 quickFilters.Util.createMessageIdArray: target = undefined qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:43.929  [1 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.929  [0 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.929  [0 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.929  [0 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.930  [1 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.930  [0 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.930  [0 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.930  [0 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.930  [0 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.931  [1 ms]   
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
quickFilters {CREATEFILTER} 13:5:43.931  [0 ms]   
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
quickFilters 13:5:43.932  [1 ms]   
 Drop event detected! qFilters-utils.js:971:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.952  [20 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.954  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.956  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.958  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.975  [17 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.975  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.976  [1 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.976  [0 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.988  [12 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:43.990  [2 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:44.2  [12 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:44.19  [17 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:44.36  [17 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {EVENTS,MSGMOVE} 13:5:44.77  [41 ms]   
 FolderListener.onMessageAdded() [xpconnect wrapped nsIMsgDBHdr] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.83  [6 ms]   
 startFilterAssistant() - [1] current template - before assistant: "quickFilterCustomTemplate: Nach Domain" qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.EXEC} 13:5:44.84  [1 ms]   
 createFilterQuickFilterExec() start 
Object { sourceFolder: XPCWrappedNative_NoHelper, targetFolder: XPCWrappedNative_NoHelper, messageList: (10) […], filterAction: 16, filterActionExt: null, isMsgContext: false, context: "onTreeviewDrop" }
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.86  [2 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.86  [0 ms]   
 folders: qi327, issue 327 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.86  [0 ms]   
 cloning header[0] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.86  [0 ms]   
 COPIED     ***********************
 property messageId                 : 750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com - string
 property messageKey                : 16 - number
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
quickFilters {CREATEFILTER} 13:5:44.86  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.87  [1 ms]   
 cloned header[0] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.87  [0 ms]   
 cloning header[1] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.87  [0 ms]   
 COPIED     ***********************
 property messageId                 : 72ff8048-386e-49b3-8790-cad641c2e024@gmail.com - string
 property messageKey                : 13 - number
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
quickFilters {CREATEFILTER} 13:5:44.87  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.87  [0 ms]   
 cloned header[1] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.87  [0 ms]   
 cloning header[2] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.87  [0 ms]   
 COPIED     ***********************
 property messageId                 : a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com - string
 property messageKey                : 15 - number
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
quickFilters {CREATEFILTER} 13:5:44.87  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.87  [0 ms]   
 cloned header[2] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.87  [0 ms]   
 cloning header[3] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.88  [1 ms]   
 COPIED     ***********************
 property messageId                 : 5b478494-f36c-415f-84ef-49b075ef575c@gmail.com - string
 property messageKey                : 14 - number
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
quickFilters {CREATEFILTER} 13:5:44.88  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.88  [0 ms]   
 cloned header[3] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.88  [0 ms]   
 cloning header[4] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.89  [1 ms]   
 COPIED     ***********************
 property messageId                 : edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com - string
 property messageKey                : 12 - number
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
quickFilters {CREATEFILTER} 13:5:44.89  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.89  [0 ms]   
 cloned header[4] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.89  [0 ms]   
 cloning header[5] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.89  [0 ms]   
 COPIED     ***********************
 property messageId                 : 395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com - string
 property messageKey                : 19 - number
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
quickFilters {CREATEFILTER} 13:5:44.89  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.89  [0 ms]   
 cloned header[5] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.89  [0 ms]   
 cloning header[6] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.89  [0 ms]   
 COPIED     ***********************
 property messageId                 : 3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it - string
 property messageKey                : 18 - number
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
quickFilters {CREATEFILTER} 13:5:44.89  [0 ms]   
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.89  [0 ms]   
 cloned header[6] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.90  [1 ms]   
 cloning header[7] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.90  [0 ms]   
 COPIED     ***********************
 property messageId                 : 49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com - string
 property messageKey                : 21 - number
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
quickFilters {CREATEFILTER} 13:5:44.90  [0 ms]   
 Message(
  [qi327] restore messageList[7] Id =49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.90  [0 ms]   
 cloned header[7] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.90  [0 ms]   
 cloning header[8] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.90  [0 ms]   
 COPIED     ***********************
 property messageId                 : e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com - string
 property messageKey                : 20 - number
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
quickFilters {CREATEFILTER} 13:5:44.90  [0 ms]   
 Message(
  [qi327] restore messageList[8] Id =e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.90  [0 ms]   
 cloned header[8] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.90  [0 ms]   
 cloning header[9] in qi327 ... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.90  [0 ms]   
 COPIED     ***********************
 property messageId                 : a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com - string
 property messageKey                : 22 - number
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
quickFilters {CREATEFILTER} 13:5:44.91  [1 ms]   
 Message(
  [qi327] restore messageList[9] Id =a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com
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
quickFilters {CREATEFILTER.REFRESHHEADERS} 13:5:44.91  [0 ms]   
 cloned header[9] qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.91  [0 ms]   
  Starting source folder validation for issue 327
 current template: "quickFilterCustomTemplate: Nach Domain"
qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.91  [0 ms]   
 Validation passed: server of sourceFolder issue 327 can have filters qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.907  [816 ms]   
 messageList.length = 10 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.907  [0 ms]   
 got msg; messageKey=16 qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.907  [0 ms]   
 Message(
  messageKey=16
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
quickFilters {CREATEFILTER} 13:5:44.907  [0 ms]   
 parsing msg header... qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.907  [0 ms]   
 emailAddress = axel.grude@gmail.com, ccAddress = N/A, bccAddress = N/A qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.907  [0 ms]   
 message header parsed. qFilters-utils.js:1093:13
quickFilters {CREATEFILTER} 13:5:44.908  [1 ms]   
 previewText=(empty) qFilters-utils.js:1093:13
HTML Assistant Request Id: assistant_6b140c28 qFilters-utils.js:1066:13
quickFilters {ASSISTANT.MSG} 13:5:44.911  [3 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=47, type=number, headerId=750f672d-be80-44a6-a389-b65cdbb06e0d@gmail.com, time=1796475944911 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:5:44.913  [2 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=44, type=number, headerId=72ff8048-386e-49b3-8790-cad641c2e024@gmail.com, time=1796475944913 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:5:44.914  [1 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=46, type=number, headerId=a475b05f-798d-4a36-a35f-bf68d1e7c41b@gmail.com, time=1796475944914 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:5:44.916  [2 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=45, type=number, headerId=5b478494-f36c-415f-84ef-49b075ef575c@gmail.com, time=1796475944916 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:5:44.919  [3 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=43, type=number, headerId=edacfe4e-fd2a-4e68-9353-0c20485aaa54@gmail.com, time=1796475944919 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:5:44.922  [3 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=50, type=number, headerId=395e1fe6-0250-4dc9-b9a1-c6c95ba4c2cb@gmail.com, time=1796475944922 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:5:44.924  [2 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=49, type=number, headerId=3A8DF551.00F374B2.AFC9093E.B14574B3.posta-certificata@legalmail.it, time=1796475944924 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:5:44.927  [3 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=52, type=number, headerId=49aec2c0-4db2-4407-9a40-25d16050d988@gmail.com, time=1796475944927 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:5:44.929  [2 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=51, type=number, headerId=e53262ee-47ac-4ac2-a0bf-966ddf43febd@gmail.com, time=1796475944929 qFilters-utils.js:1093:13
quickFilters {ASSISTANT.MSG} 13:5:44.930  [1 ms]   
 Preview conversion: request=assistant_6b140c28, apiId=53, type=number, headerId=a2d22e29-4adb-c29d-1a30-5bd0f277d01a@gmail.com, time=1796475944930 qFilters-utils.js:1093:13
quickFilters {BUILDFILTER} 13:5:44.931  [1 ms]   
 Calling background with function: quickFiltersAssistant
Current template: "quickFilterCustomTemplate: Nach Domain" 
Object { func: "quickFiltersAssistant", context: "onTreeviewDrop", preview: {…}, requestId: "assistant_6b140c28", selectedApiMessages: (10) […], movePreview: null, filterAction: 16, filterActionExt: null, sourceFolder: {…}, targetFolder: {…} }
qFilters-utils.js:1093:13
=========================
BACKGROUND LISTENER received: quickFiltersAssistant
========================= qFi-background.js:998:15
quickFilters 13:5:44.946  [15 ms]   
 displayAssistant()
context=onTreeviewDrop
requestId=assistant_6b140c28 qFilters-utils.js:971:13
quickFilters 13:5:44.947  [1 ms]   
 assistantURL=moz-extension://e25051b7-7b75-4282-8032-c438e8d1a5da/html/filterAssistant.html qFilters-utils.js:971:13
quickFilters 13:5:44.947  [0 ms]   
 url=moz-extension://e25051b7-7b75-4282-8032-c438e8d1a5da/html/filterAssistant.html qFilters-utils.js:971:13
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157
quickFilters 13:5:45.126  [179 ms]   
 FiltersAPI.getFilters(imap://thunderbirddaily67%40gmail.com@imap.gmail.com/Addons/quickfilters/issue 327) qFilters-utils.js:971:13
quickFilters 13:5:45.127  [1 ms]   
 found 86 filters for server[server1] thunderbirddaily 67. Iterating... qFilters-utils.js:971:13
Selected Mails from API: 
Array(10) [ {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…} ]
qFi-background.js:480:13
selectedFilters: undefined qFi-background.js:481:13
load event fired! filterAssistant.js:102:13
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157
quickFilters 13:5:45.566  [439 ms]   
 FiltersAPI.getFilters(mailbox://nobody@Local%20Folders) qFilters-utils.js:971:13
quickFilters 13:5:45.567  [1 ms]   
 found 11 filters for server[server2] Local Folders. Iterating... qFilters-utils.js:971:13
quickFilters {ASSISTANT.MSG} [logTime init]
 Preview trying MailExtension API: request=assistant_6b140c28, apiId=47, type=number, count=10, time=1796475945570 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:5:45.580 [4 ms]   
 previewFromApi() Loading message id: 47... assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:5:45.602 [22 ms]   
 Preview lookup succeeded: request=assistant_6b140c28, apiId=47, type=number, time=1796475945601 assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:5:45.603 [1 ms]   
 Preview API fields: request=assistant_6b140c28, author="Axel Grude <axel.grude@gmail.com>", recipients=["TB Daily 67 <thunderbirddaily67@gmail.com>"], subject="[quickFilters] test - subject edited", date="2022-12-24T13:44:39.000Z", size=11212, folder={"id":"account2://testLocal/qi327","name":"qi327","path":"/testLocal/qi327","specialUse":[],"isFavorite":false,"isRoot":false,"isTag":false,"isUnified":false,"isVirtual":false,"accountId":"account2"} assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:5:45.604 [1 ms]   
 initPreview() 
Object { preview: {…}, source: "api" }
assistant-util.js:61:13
quickFilters {ASSISTANT.MSG} 13:5:45.607 [3 ms]   
 Preview rendered fields: request=assistant_6b140c28, from="Axel Grude <axel.grude@gmail.com>", to="TB Daily 67 <thunderbirddaily67@gmail.com>", subject="[quickFilters] test - subject edited", date="24/12/2022, 13:44:39" assistant-util.js:61:13
quickFilters 13:5:45.610 [3 ms]   
 selectTemplateItemTimer() assistant-util.js:42:13
