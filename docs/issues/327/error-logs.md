comment https://github.com/RealRaven2000/quickFilters/issues/327#issuecomment-7332606001
1d ago via email:


I saw that I also had Debug active. So deactivited that. Here's the result:\
\
NS_ERROR_FAILURE: error executing async statement\
&#x20;   handleCompletion\
resource:///modules/calendar/CalStorageDatabase.sys.mjs:282\
calendar-invitations-manager.js:126:15\
Empty string passed to getElementById(). index.html\
Empty string passed to getElementById(). tree-view\.mjs:1894:7\
\=========================\
BACKGROUND LISTENER received: quickFiltersAssistant\
\========================= qFi-background.js:943:15\
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157\
WebExtensions: Checking filter 0 : Lawrie Cherniack » Junk ...\
implementation.js:193\
WebExtensions: Checking filter 1 : Good News ... implementation.js:193\
WebExtensions: Checking filter 2 : OA » General ... implementation.js:193\
WebExtensions: Checking filter 3 : OA » Sponsees & Others +m ...\
implementation.js:193\
WebExtensions: Checking filter 4 : 221 Wellington » 12D Personal ...\
implementation.js:193\
WebExtensions: Checking filter 5 : OA » Big Book Studies ...\
implementation.js:193\
WebExtensions: Checking filter 6 : Inbox » WCB Committee ...\
implementation.js:193\
WebExtensions: Checking filter 7 : Interests » Politics ...\
implementation.js:193\
WebExtensions: Checking filter 8 : Boards » 221 Wellington ...\
implementation.js:193\
WebExtensions: Checking filter 9 : OA » Facebook BB Study ...\
implementation.js:193\
WebExtensions: Checking filter 10 : Inbox ... implementation.js:193\
WebExtensions: Checking filter 11 : Jewish Culture » UM Yiddish Course\
... implementation.js:193\
WebExtensions: Checking filter 12 : Interests » Book Club and Beagle\
Boys ... implementation.js:193\
WebExtensions: Checking filter 13 : Computers » Ask Woody ...\
implementation.js:193\
WebExtensions: Checking filter 14 : Interests » Computers ...\
implementation.js:193\
WebExtensions: Checking filter 15 : OA » bigbook.info ...\
implementation.js:193\
WebExtensions: Checking filter 16 : Interests » CCPA ...\
implementation.js:193\
WebExtensions: Checking filter 17 : Carleton » Reunion 2026 ...\
implementation.js:193\
WebExtensions: Checking filter 18 : Interests » Magic ...\
implementation.js:193\
WebExtensions: Checking filter 19 : OA » Notices of meetings ...\
implementation.js:193\
WebExtensions: Checking filter 20 : Interests » PayPal eBay ...\
implementation.js:193\
WebExtensions: Checking filter 21 : Interests » Environment ...\
implementation.js:193\
WebExtensions: Checking filter 22 : Inbox » Heywood Victoria ...\
implementation.js:193\
WebExtensions: Checking filter 23 : Inbox » LC BC Finances ...\
implementation.js:193\
WebExtensions: Checking filter 24 : Good News » Marginalia ...\
implementation.js:193\
WebExtensions: Checking filter 25 : Inbox » Bulletins +m ...\
implementation.js:193\
WebExtensions: Checking filter 26 : Inbox » Lidstones ...\
implementation.js:193\
WebExtensions: Checking filter 27 : Inbox » News ... implementation.js:193\
WebExtensions: Checking filter 28 : OA » Intergroup ...\
implementation.js:193\
WebExtensions: Checking filter 29 : Valuable Causes ...\
implementation.js:193\
WebExtensions: Checking filter 30 : Interests » Carleton ...\
implementation.js:193\
WebExtensions: Checking filter 31 : Interests » Toscanini ...\
implementation.js:193\
WebExtensions: Checking filter 32 : Interests » Jewish Culture ...\
implementation.js:193\
WebExtensions: Checking filter 33 : Lawrie Cherniack » Transactions &\
Computers ... implementation.js:193\
WebExtensions: Checking filter 34 : Interests » Nota Bene ...\
implementation.js:193\
WebExtensions: Checking filter 35 : Interests » Dr. Mirkin ...\
implementation.js:193\
WebExtensions: Returning results.\
Array [ {…} ]\
implementation.js:262\
load event fired! filterAssistant.js:102:13\
Resolving assistantResult[assistant_6b0f7dd5]: with result "success"\
Object { command: "assistantResult", requestId: "assistant_6b0f7dd5",\
result: "success", params: {…} }\
assistant-lifecycle.mjs:67:14\
FiltaQuilla [logTime init]\
&#x20;fq_FilterEditor.js - start... filtaquilla-util.js:254:13\
FiltaQuilla 21:9:33.790  [0 ms]\
&#x20;fq_FilterEditor.js - Finished. filtaquilla-util.js:254:13\
\=========================\
BACKGROUND LISTENER received: getAssistantMode\
\========================= qFi-background.js:943:15\
\=========================\
BACKGROUND LISTENER received: getLicenseInfo\
\========================= qFi-background.js:943:15\
\=========================\
BACKGROUND LISTENER received: getPlatformInfo\
\========================= qFi-background.js:943:15\
\=========================\
BACKGROUND LISTENER received: getBrowserInfo\
\========================= qFi-background.js:943:15\
\=========================\
BACKGROUND LISTENER received: getAddonInfo\
\========================= qFi-background.js:943:15\
\

comment https://github.com/RealRaven2000/quickFilters/issues/327#issuecomment-7358098852
13h ago:


Empty string passed to getElementById(). tree-view.mjs:1894:7
Empty string passed to getElementById(). tree-view.mjs:1894:7
BACKGROUND LISTENER received: quickFiltersAssistant
========================= qFi-background.js:943:15
WebExtensions: quickFilters - filtersAPI.getFilters() implementation.js:157
WebExtensions: Checking filter 0 : Lawrie Cherniack » Junk ... implementation.js:193
WebExtensions: Checking filter 1 : Good News ... implementation.js:193
WebExtensions: Checking filter 2 : OA » General ... implementation.js:193
WebExtensions: Checking filter 3 : OA » Sponsees & Others +m ... implementation.js:193
WebExtensions: Checking filter 4 : 221 Wellington » 12D Personal ... implementation.js:193
WebExtensions: Checking filter 5 : OA » Big Book Studies ... implementation.js:193
WebExtensions: Checking filter 6 : Inbox » WCB Committee ... implementation.js:193
WebExtensions: Checking filter 7 : Interests » Politics ... implementation.js:193
WebExtensions: Checking filter 8 : Boards » 221 Wellington ... implementation.js:193
WebExtensions: Checking filter 9 : OA » Facebook BB Study ... implementation.js:193
WebExtensions: Checking filter 10 : Inbox ... implementation.js:193
WebExtensions: Checking filter 11 : Jewish Culture » UM Yiddish Course ... implementation.js:193
WebExtensions: Checking filter 12 : Interests » Book Club and Beagle Boys ... implementation.js:193
WebExtensions: Checking filter 13 : Computers » Ask Woody ... implementation.js:193
WebExtensions: Checking filter 14 : Interests » Computers ... implementation.js:193
WebExtensions: Checking filter 15 : OA » bigbook.info ... implementation.js:193
WebExtensions: Checking filter 16 : Interests » CCPA ... implementation.js:193
WebExtensions: Checking filter 17 : Carleton » Reunion 2026 ... implementation.js:193
WebExtensions: Checking filter 18 : Interests » Magic ... implementation.js:193
WebExtensions: Checking filter 19 : OA » Notices of meetings ... implementation.js:193
WebExtensions: Checking filter 20 : Interests » PayPal eBay ... implementation.js:193
WebExtensions: Checking filter 21 : Interests » Environment ... implementation.js:193
WebExtensions: Checking filter 22 : Inbox » Heywood Victoria ... implementation.js:193
WebExtensions: Checking filter 23 : Inbox » LC BC Finances ... implementation.js:193
WebExtensions: Checking filter 24 : Good News » Marginalia ... implementation.js:193
WebExtensions: Checking filter 25 : Inbox » Bulletins +m ... implementation.js:193
WebExtensions: Checking filter 26 : Inbox » Lidstones ... implementation.js:193
WebExtensions: Checking filter 27 : Inbox » News ... implementation.js:193
WebExtensions: Checking filter 28 : OA » Intergroup ... implementation.js:193
WebExtensions: Checking filter 29 : Valuable Causes ... implementation.js:193
WebExtensions: Checking filter 30 : Interests » Carleton ... implementation.js:193
WebExtensions: Checking filter 31 : Interests » Toscanini ... implementation.js:193
WebExtensions: Checking filter 32 : Interests » Jewish Culture ... implementation.js:193
WebExtensions: Checking filter 33 : Lawrie Cherniack » Transactions & Computers ... implementation.js:193
WebExtensions: Checking filter 34 : Interests » Nota Bene ... implementation.js:193
WebExtensions: Checking filter 35 : Interests » Dr. Mirkin ... implementation.js:193
WebExtensions: Returning results.
Array [ {…} ]
implementation.js:262
load event fired! filterAssistant.js:102:13