"use strict";
/* 
BEGIN LICENSE BLOCK

quickFilters is released under the Creative Commons (CC BY-ND 4.0)
Attribution-NoDerivatives 4.0 International (CC BY-ND 4.0) 
For details, please refer to license.txt in the root folder of this extension

END LICENSE BLOCK 
*/

/* 
  globals
    MsgFilterList,
    FiltaQuilla,
    specialTabs,
*/

// note: in QuickFolder_s, this object is simply called "Filter"!
quickFilters.Worker = {
  bundle: null,
  // Legacy compatibility alias for older QuickFolders code paths.
  get FilterMode() {
    const result = !!quickFilters.Util.AssistantActive;
    console.log(`deprecated FilterMode getter called. Returns ${result}`);
    return result;
  },
  set FilterMode(active) {
    quickFilters.Util.AssistantActive = !!active;
  },
  reRunCount: 0, // avoid endless loop
  promiseCreateFilter: false, // quickmove semaphor

  waitForCoreReady: async function () {
    // Cross-add-on calls can arrive before quickFilters finished startup in this window.
    const currentWindow = window;
    const getWindowContext = () => {
      const doc = currentWindow?.document;
      const docUri = doc?.documentURI || currentWindow?.location?.href || "(unknown-uri)";
      const winType = doc?.documentElement?.getAttribute("windowtype") || "(unknown-type)";
      return `${docUri} [${winType}]`;
    };

    if (quickFilters?.Preferences?.isDebugOption?.("assistant")) {
      quickFilters?.Util?.logDebug(`waitForCoreReady() context: ${getWindowContext()}`);
    }

    for (let attempt = 0; attempt < 20; attempt++) {
      const hasNotify = !!quickFilters?.Util?.notifyTools?.notifyBackground;
      const cacheGate = quickFilters?.Preferences?.cache?.awaitReady;
      if (hasNotify && cacheGate) {
        await cacheGate;
        return true;
      }
      await new Promise((resolve) => currentWindow.setTimeout(resolve, 50));
    }
    quickFilters?.Util?.logDebug(`waitForCoreReady() timeout in context: ${getWindowContext()}`);
    return false;
  },

  // FILTER WIZARD FUNCTIONS ...
  showMessage: function showMessage(show) {
    quickFilters.Preferences.setBoolPref("filters.showMessage", show);
  },

  onCloseNotification: function onCloseNotification(eventType, notifyBox, notificationKey) {
    quickFilters.Util.logDebug("onCloseNotification(" + notificationKey + ")");
    window.setTimeout(function () {
      // Postbox doesn't tidy up after itself?
      let item = notifyBox.getNotificationWithValue(notificationKey);
      if (item) {
        // http://mxr.mozilla.org/mozilla-central/source/toolkit/content/widgets/notification.xml#164
        notifyBox.removeNotification(item, false); // skipAnimation  (quickFilters.Util.Application == 'Postbox')->false
      }
    }, 200);
  },

  // this function is currently called by QuickFolders to overwrite that filter worker process with this one!
  // Problem: it reads the old flag quickFilters.Worker.FilterMode!
  toggleFilterMode: async function (active, silent) {
    await this.toggle_FilterMode(active, silent);
  },

  /**
   * toggles the filter mode so that dragging emails will
   * open the filter assistant
   *
   * @param {bool} start or stop filter mode
   */
  toggle_FilterMode: async function (active, silent) {
    const util = quickFilters.Util,
      worker = quickFilters.Worker;
    await this.waitForCoreReady();

    function removeOldNotification(box, active, id) {
      if (!active && box) {
        let item = box.getNotificationWithValue(id);
        if (item) {
          box.removeNotification(item, false);
        }
      }
    }

    util.logDebugOptional("filters", "toggle_FilterMode(" + active + ")");
    let notifyBox,
      imgSrc = "chrome://quickfilters/content/skin/filterTemplate.png";

    if (!silent) {
      notifyBox = specialTabs.msgNotificationBar;
      let notificationKey = "quickfilters-filter";
      // do a tidy up in case this is already open!
      if (notifyBox) {
        try {
          removeOldNotification(notifyBox, false, "quickfolders-filter");
        } catch {;}

        let item = notifyBox.getNotificationWithValue(notificationKey);
        if (item) {
          // second parameter in Postbox(not documented): skipAnimation
          notifyBox.removeNotification(item, false);
        }
      } else {
        util.logToConsole(
          "Sorry - I cannot show notifyBox, cannot find element \n" +
            "toggle_FilterMode(active=" +
            active +
            ", silent=false);"
        );
      }

      if (
        active &&
        !quickFilters.Util.AssistantActive && // was this.FilterMode
        quickFilters.Preferences.getBoolPref("filters.showMessage")
      ) {
        let theText = util
          .getBundleString(
            "filters.toggleMessage.notificationText",
            "Assisted filter mode started. Whenever you move an email into another mail folder a 'Create Filter Rule' assistant will start." +
              " #1 uses message filters for automatically moving emails based on rules such as 'who is the sender?', 'is a certain keyword in the subject line?'." +
              " To stop filter assisted mode, press the quickFilters Assistant button again."
          )
          .replace("#1", util.Application);
        let dontShow = util.getBundleString(
          "filters.toggleMessage.dontShow",
          "Do not show this message again."
        );

        if (notifyBox) {
          // button for disabling this notification in the future
          const nbox_buttons = [
            {
              label: dontShow,
              accessKey: null,
              callback: function () {
                worker.showMessage(false);
              },
              popup: null,
            },
          ];

          const notification = await notifyBox.appendNotification(
            notificationKey, // "String identifier that can uniquely identify the type of the notification."
            {
              priority: notifyBox.PRIORITY_WARNING_MEDIUM,
              label: theText,
              eventCallback: (eventType) => {
                worker.onCloseNotification(eventType, notifyBox, notificationKey);
              },
            },
            nbox_buttons // no buttons
          );

          let containerSelector;
          switch (notification?.messageImage?.tagName) {
            case "span":
              containerSelector = ".container"; // Tb115
              break;
            case "img":
              containerSelector = ".icon-container"; // Tb128
              break;
          }

          if (containerSelector) {
            let linkEl = document.createElement("link");
            linkEl.setAttribute("rel", "stylesheet");
            linkEl.setAttribute(
              "href",
              "chrome://quickfilters/content/skin/qFilters-notifications.css"
            );
            notification.shadowRoot.insertBefore(
              linkEl,
              notification.shadowRoot.firstChild.nextSibling
            );

            let container = notification.shadowRoot.querySelector(containerSelector);
            if (container) {
              let im = document.createElement("img");
              im.setAttribute("src", imgSrc);
              container.insertBefore(im, notification.shadowRoot.querySelector(".icon"));
              // remove warning icon:
              container.removeChild(notification.shadowRoot.querySelector(".icon"));
            }
          }
        }
      }
    }

    worker.FilterMode = active; // keep this for backwards compatibility with QuickFolders
    // (it's read there at the moment when the "Create Filters..." menu item on the tool menu is clicked.)
    // it then calls window.quickFilters.Worker.toggleFilterMode directly
    // (to be replaced with the correct event in future)
    // internally, we will now use Util.AssistantActive

    // Canonical state is maintained in background. Local Util.AssistantActive is a synced cache.
    // Do not await UI button fan-out here to keep bridge flow deterministic.
    await quickFilters.Util.setAssistantMode(active, { updateButton: false });

    // UI-only button sync runs async and must never block assistant bridging.
    quickFilters.Util.notifyTools
      .notifyBackground({
        func: "setAssistantButton",
        active,
      })
      .catch((ex) => {
        util.logDebugOptional("assistant", "setAssistantButton async error:", ex);
      });

    if (!silent) {
      removeOldNotification(notifyBox, active, "quickfilters-filter");
    }

    // Bridge-first integration: use external messaging instead of direct QuickFolders globals.
    let syncQuickFoldersAssistant = await quickFilters.Util.notifyTools.notifyBackground({
      func: "setQuickFoldersAssistantMode",
      active,
    });
    if (typeof syncQuickFoldersAssistant === "undefined") {
      util.logDebugOptional(
        "assistant",
        "setQuickFoldersAssistantMode returned undefined - retrying once after startup race."
      );
      await new Promise((resolve) => window.setTimeout(resolve, 60));
      syncQuickFoldersAssistant = await quickFilters.Util.notifyTools.notifyBackground({
        func: "setQuickFoldersAssistantMode",
        active,
      });
    }
    util.logDebugOptional(
      "assistant",
      "setQuickFoldersAssistantMode response:",
      syncQuickFoldersAssistant
    );

    // Temporary fallback for older QuickFolders builds without external command support.
    const shouldUseLegacyFallback =
      !!window.QuickFolders &&
      (!syncQuickFoldersAssistant || syncQuickFoldersAssistant.unavailable === true);
    if (shouldUseLegacyFallback) {
      // legacy side-effects!
      let QF = window.QuickFolders,
        QFwork = QF.FilterWorker ? QF.FilterWorker : QF.Filter;
      const hasAssistantActive = typeof QFwork?.AssistantActive !== "undefined";
      const qfAssistantActive = hasAssistantActive ? !!QFwork.AssistantActive : null;
      const shouldToggle = hasAssistantActive ? qfAssistantActive != active : true;
      if (shouldToggle) {
        quickFilters.Util.logDebug("Toggle filter assistant mode in QuickFolders (legacy fallback)!");
        await QFwork.toggle_FilterMode(active);
      }
    } else if (syncQuickFoldersAssistant && syncQuickFoldersAssistant.ok === false) {
      util.logDebugOptional(
        "assistant",
        "QuickFolders bridge returned an error; skipping legacy fallback to avoid deprecated FilterMode access.",
        syncQuickFoldersAssistant
      );
    }

    if (!silent) {
      removeOldNotification(notifyBox, active, "quickfolders-filter");
    }
  },

  // targetFilter is passed in when a filter was merged and thus not created at the top of list
  openFilterList: function (isRefresh, sourceFolder, targetFilter, targetFolder, isAlphabetic) {
    let util = quickFilters.Util,
      win;
    try {
      util.logDebug(
        "openFilterList(" + isRefresh + ", " + sourceFolder
          ? sourceFolder.prettyName || sourceFolder.localizedName
          : "no sourceFolder" + ", " + targetFilter
          ? targetFilter.name
          : "no targetFilter" + ", " + targetFolder
          ? targetFolder.prettyName || targetFolder.localizedName
          : "no targetFolder" + ")"
      );
      win = util.getLastFilterListWindow();
      // [Bug 25203] "Error when adding a filter if Message Filters window is already open"
      // Thunderbird bug - if the filter list is already open and refresh is true
      // it throws "desiredWindow.refresh is not a function"
      if (!win) {
        let args = { refresh: isRefresh, folder: sourceFolder };
        if (targetFilter) {
          // qF special method
          args.targetFilter = targetFilter;
          args.alphabetic = isAlphabetic || false;
          // after patch: args.filter = targetFilter;
        }
        if (targetFolder) {
          args.targetFolder = targetFolder;
        }
        MsgFilterList(args);
      } else {
        // we must make sure server and sourceFolder are selected (?) should already be correct
        // avoid quickFilters.List being closured!
        win.focus();
        if (targetFilter) {
          win.quickFilters.List.rebuildFilterList();
          setTimeout(function () {
            let quickFiltersList = win.quickFilters.List;
            quickFiltersList.selectFilter(targetFilter);
            if (isAlphabetic) {
              quickFiltersList.moveAlphabetic(targetFilter); // async!
            }
          });
        } else {
          MsgFilterList({ refresh: isRefresh, folder: sourceFolder });
        }
      }
    } catch {;}
    if (!win) {
      win = util.getLastFilterListWindow();
    }
    return win;
  },

  parseHeader: function (parser, msgHeader) {
    return parser.extractHeaderAddressMailboxes(msgHeader);
  },

  // add a "cloned" version of messageHeader to the messageList array.
  // checks both folders for the message header, but folder2 is optional
  refreshHeaders: function (messageList, folder, folder2) {
    function pad(str, len) {
      if (len + 1 >= str.length) {
        str = str + Array(len + 1 - str.length).join(" ");
      }
      return str;
    }
    function appendProperty(str, msgHdr, propertyName) {
      return (
        str +
        ` ${pad("property " + propertyName, 35)}: ${
          typeof msgHdr[propertyName] == "function" ? "Function()" : msgHdr[propertyName]
        } - ${typeof msgHdr[propertyName]}\n`
      );
    }
    const util = quickFilters.Util;
    let fails = 0;
    try {
      if (!folder) {
        return false;
      }
      util.logDebugOptional(
        "createFilter.refreshHeaders",
        `folders: ${folder.name}, ${folder2 ? folder2.name : "<none>"}`
      );
      if (!messageList || !messageList.length) {
        return false;
      }
      if (messageList[0].msgClone && messageList[0].msgClone.initialized) {
        return true;
      }
      const messageDb1 = folder.msgDatabase;
      let messageDb2 = null;
      if (folder2) {
        try {
          messageDb2 = folder2.msgDatabase;
        } catch (ex) {
          // Component can throw 0x80550005
          quickFilters.Util.logException("refreshHeaders()", ex);
        }
      }

      for (let i = 0; i < messageList.length; i++) {
        let theMsg = messageList[i];
        if (theMsg.msgClone && theMsg.msgClone.initialized) {
          util.logDebugOptional(
            "createFilter.refreshHeaders",
            `Clone[${i}] already initialized - skip.`
          );
          continue;
        }
        util.logDebugOptional(
          "createFilter.refreshHeaders",
          `cloning header[${i}] in ${folder.prettyName || folder.localizedName} ...`
        );
        // Preserve the supplied record's identity: different stored messages
        // can share Message-ID, so searching by that header can select a sibling.
        let msgHdr = null;
        const existingHeader = theMsg.msgHeader;
        const existingFolderURI = existingHeader?.folder?.URI ?? "";
        const existingKey = existingHeader?.messageKey ?? "";
        if (existingFolderURI !== "" && existingKey !== "") {
          for (const [candidateFolder, database] of [[folder, messageDb1], [folder2, messageDb2]]) {
            if (!database || candidateFolder?.URI !== existingFolderURI) {
              continue;
            }
            try {
              const candidate = database.getMsgHdrForKey(existingKey);
              if (candidate && candidate.messageId === theMsg.messageId) {
                msgHdr = candidate;
                break;
              }
            } catch (ex) {
              util.logDebugOptional(
                "createFilter.refreshHeaders",
                `Could not refresh message key ${existingKey} in ${existingFolderURI}: ${ex}`
              );
            }
          }
        }
        if (!msgHdr) {
          msgHdr = messageDb1.getMsgHdrForMessageID(theMsg.messageId);
        }
        if (!msgHdr && messageDb2) {
          msgHdr = messageDb2.getMsgHdrForMessageID(theMsg.messageId);
        }
        if (!msgHdr) {
          util.logDebugOptional(
            "createFilter.refreshHeaders",
            `No matching Message Header in folder [${folder.prettyName || folder.localizedName}]` +
              ` for id: ${theMsg.messageId}`
          );
        }
        if (!msgHdr) {
          util.logDebugOptional(
            "createFilter.refreshHeaders",
            `No Message Header in folder [${folder.prettyName || folder.localizedName}]` +
              ` for id: ${theMsg.messageId}`
          );
          fails++;
          continue;
        }
        theMsg.msgHeader = msgHdr;
        if (!msgHdr.accountKey && !msgHdr.author) {
          util.logDebugOptional(
            "createFilter.refreshHeaders",
            `Message Header for id: ${theMsg.messageId} doesn't have account Key and Author`
          );
          fails++;
          continue;
        }

        /**** CLONE MESSAGE HEADERS ****/
        let messageClone = { initialized: false },
          dbg = {
            test: "",
            test2: "",
            countInit: 0,
          };
        quickFilters.Shim.cloneHeaders(msgHdr, messageClone, dbg, appendProperty);

        if (dbg.countInit > 1) {
          messageClone.initialized = true;
          dbg.test += "STRING PROPERTIES  **********\n";
          // this string property doesn't exist :( => check in Tb102!
          messageClone.PreviewText = msgHdr.getStringProperty("preview");
          dbg.test = appendProperty(dbg.test, messageClone, "PreviewText");
          messageClone.Keywords = msgHdr.getStringProperty("keywords");
          dbg.test = appendProperty(dbg.test, messageClone, "Keywords");
        }
        util.logDebugOptional(
          "createFilter.refreshHeaders",
          "COPIED     ***********************\n" +
            dbg.test +
            "NOT COPIED     *******************\n" +
            dbg.test2
        );
        theMsg.msgClone = messageClone;
        util.debugMsgAndFolders(
          `[${folder.prettyName || folder.localizedName}] restore messageList[${i}] Id `,
          messageList[i].messageId,
          folder,
          messageList[i].msgHeader
        );
        util.logDebugOptional("createFilter.refreshHeaders", `cloned header[${i}]`);
      }
    } catch (ex) {
      util.logException("refreshHeaders failed", ex);
      return false;
    }
    return fails == 0;
  },

  /**
   * Validate message.accountKey against current accounts.
   * @param {nsIMsgAccount[]} accounts - Array of accounts (from MailServices.accounts)
   * @param {nsIMsgDBHdr} msg - Message header
   * @returns {string|null} - Valid accountKey, or null if not trusted
   */
  validateAccountKey: function(accounts, msg) {
    if (!msg || !msg.accountKey) {
      return null; // No account key to validate
    }
    const accountKey = msg.accountKey;

    // Try to find the matching account object
    const account = accounts.find((ac) => ac.key === accountKey);
    if (!account) {
      return null; // Key doesn't belong to any known account
    }

    // Resolve the default identity for this account
    const id = account.defaultIdentity;
    if (!id) {
      return null; // No identity to verify with
    }
    const defaultEmail = id.email?.toLowerCase();
    if (!defaultEmail) {
      return null; // No email to compare
    }

    const recipients = (msg.recipients || "").toLowerCase();
    const author = (msg.author || "").toLowerCase();

    // sanity check: account email must match either a recipient or the author
    if (recipients.includes(defaultEmail) || author.includes(defaultEmail)) {
      return accountKey; // ✅ trusted
    }

    return null; // mismatch → untrusted
  },


  getSourceFolder: function (msg) {
    const util = quickFilters.Util;
    let accountCount = 0,
      sourceFolder = null,
      aAccounts = util.Accounts,
      myIdentities = [];
    try {
      // count all default identities on system
      for (let a = 0; a < aAccounts.length; a++) {
        if (aAccounts[a].defaultIdentity) {
          accountCount++;
          myIdentities.push({ mail: aAccounts[a].defaultIdentity.email, accountIndex: a });
        }
      }

      // Get inbox from original account key - or use the only account if a SINGLE one exists
      // (Should we count LocalFolders? typically no filtering on that inbox occurs?)
      //    we could also add an account picker GUI here for Postbox,
      //    or parse From/To/Bcc for account email addresses
      let accountKey = this.validateAccountKey(aAccounts, msg);

      if (!accountKey) {
        util.logDebug(
          "getSourceFolder() - no valid accountKey in message, trying to find a match via recipients vs own accounts..."
        );
        // could be Local Folder! message could be a search result
        let recipients = util.extractEmails(msg.recipients);
        for (let i = 0; i < myIdentities.length; i++) {
          let r = recipients.find((e) => e.includes(myIdentities[i].mail));
          if (r) {
            accountKey = aAccounts[myIdentities[i].accountIndex].key;
            util.logDebug(`found match: ${accountKey} - based on email ${myIdentities[i].mail}`);
            break; // use first match.
          }
        }
      }
      // fallback to sender (in case we sent off this email ourselves)
      if (!accountKey && msg.author) {
        util.logDebug(
          "getSourceFolder() - no account from recipients, trying to find a match via author vs own accounts..."
        );
        let r = myIdentities.find((e) => msg.author.includes(e.mail));
        if (r) {
          accountKey = aAccounts[r.accountIndex].key;
          util.logDebug(`found match: ${accountKey} - based on email ${r.mail}`);
        }
      }

      if (!accountKey && accountCount != 1) {
        return null;
      }

      util.logDebugOptional(
        "getSourceFolder",
        `sourceFolder: get Inbox from account ${accountKey}`
      );
      let ac = aAccounts.find((a) => a.key == accountKey);
      if (!ac && accountCount == 1) {
        ac = aAccounts[0]; // fallback: only account!
        util.logDebugOptional("getSourceFolder", `using the only account ${ac?.incomingServer?.prettyName}`);
      }
      if (!ac) {
        return null;
      }
      util.logDebugOptional(
        "getSourceFolder",
        "Found account for source folder - " + ac?.incomingServer?.prettyName
      );
      // account.incomingServer is an nsIMsgIncomingServer
      if (ac.incomingServer && ac.incomingServer.canHaveFilters) {
        // ac.defaultIdentity
        sourceFolder = ac.incomingServer.rootFolder;
        util.logDebugOptional(
          "createFilter",
          `rootfolder: ${sourceFolder.prettyName || sourceFolder.localizedName || "(empty)"}`
        );
      } else {
        util.logDebugOptional(
          "createFilter",
          "Account - No incoming Server or cannot have filters!"
        );
        const wrn = util.getBundleString(
          "createFilter.warning.noFilterFallback",
          "Account [{1}] of mail origin cannot have filters!\nUsing current Inbox instead."
        );
        util.popupAlert(wrn.replace("{1}", ac.key));
      }

      return sourceFolder;
    } catch (ex) {
      util.logException("getSourceFolder() failed", ex);
    }
    return null;
  },
  
  createQuickFilterLock: null,

  // Developer recovery command: let awaiting workers unwind through their normal finally blocks.
  cancelBlockedAssistantRequests: function () {
    const pending = quickFilters._pendingAssistantRequests || {};
    const requests = Object.entries(pending);
    for (const [id, resolve] of requests) {
      delete pending[id];
      resolve({ result: "cancelled", params: {} });
    }
    quickFilters.Util.logToConsole(`Cancelled ${requests.length} pending assistant request(s).`);
    return requests.length;
  },

  createQuickFilter: async function (params) {
    if (this.createQuickFilterLock) {
      quickFilters.Util.logDebug(
        `createQuickFilter() blocked by previous call - unfinished!`
      );
      return this.createQuickFilterLock; // Return the current pending promise
    }

    // store the promise so it can be used to lock out concurrent calls
    this.createQuickFilterLock = this.createQuickFilterExec(params);
    try {
      // return await forces the try/catch inside the async function
      // to catch rejections, instead of passing them to the caller.
      return await this.createQuickFilterLock; // return the result of the async operation (as a promise)
    } finally {
      this.createQuickFilterLock = null;
      quickFilters.Util.logDebug(`createQuickFilter() lock released.`);
    }
  },

  // folder is the target folder - we might also need the source folder
  // added apiMessageList array !
  createQuickFilterExec: async function (params) {
    // Destructure for easier access inside the function
    let { sourceFolder } = params;
    const { targetFolder, messageList, filterAction, filterActionExt, isMsgContext } = params;
    // params may also contain the selectedApiMessages array which gives us context data
    // from right-clicking a message! See below when "quickFiltersAssistant" is called
    // via background notification
    const util = quickFilters.Util,
      Ci = Components.interfaces,
      prefs = quickFilters.Preferences;

    var { MailServices } = ChromeUtils.importESModule("resource:///modules/MailServices.sys.mjs");
    util.logDebugOptional("createFilter.exec", "createFilterQuickFilterExec() start", params);

    // do an async repeat if it fails for the first time
    function rerun(reason) {
      quickFilters.Worker.reRunCount++;
      util.logDebugOptional("createFilter", `rerun(${quickFilters.Worker.reRunCount}) : ${reason}`);
      if (quickFilters.Worker.reRunCount > 5) {
        // NOTE FOR REVIEWERS - eventually I hope to fix this problem so there is no need to bother localizers with translating this message:
        let wrn =
          "Tried to create a filter " +
          (quickFilters.Worker.reRunCount + 1) +
          " times, but it didn't work out.\n" +
          "Try to move a different message. Otherwise, updating " +
          util.Application +
          " to a newer version might help.\n\n" +
          "There seems to be an issue with message Databases not being ready when emails are moved across to a different IMAP account. " +
          "We currently have a support request with the mail application teams to help us resolve this problem. " +
          "Alternatively you can use 'Create Filter From Message' on the message after you moved it, " +
          "or move the mail to a local folder.";
        util.popupAlert(wrn);
        /* Exception, we do want to log this */
        util.logToConsole(
          wrn + "\nFor more detail, activate quickFilters debug mode and check Error Console"
        );
        util.logDebug(
          `sourceFolder: ${sourceFolder || "(empty)"}\n` +
            `targetFolder: ${targetFolder}\n` +
            `messageList: ${messageList.length} items\n` +
            `filterAction: ${filterAction}\n` +
            `filterActionExt: ${filterActionExt}`
        );
        quickFilters.Worker.reRunCount = 0;
        // util.closeTempFolderTab();
        return 0;
      }
      //targetFolder.updateFolder(msgWindow);
      window.setTimeout(async function () {
        try {
          let filtered = await quickFilters.Worker.createQuickFilter(params);
          quickFilters.Util.logDebug("createQuickFilter returned: " + filtered);
        } catch (e) {
          quickFilters.Util.logHighlightDebug("Rerun call failed:", "rgba(255,0,0,0.8)", "#000", e);
        }
      }, 400);
      return 0;
    }

    if (!messageList || (!targetFolder && filterAction != Ci.nsMsgFilterAction.Delete)) {
      this.promiseCreateFilter = false;
      return null;
    }

    // new: if no source folder is given, we have to add a step for selecting an inbox / account!

    let filtersList,
      isFromMessageContext = false, // new method from message popup (create filter from msg)
      // this means messageList is an array of messages, not ids
      // as in drag+drop case!
      emailAddress,
      ccAddress,
      bccAddress,
      fflags = util.FolderFlags,
      firstMessage = messageList[0];

    /************* VALIDATE MSGHEADER  ********/
    const srcName = sourceFolder ? sourceFolder.prettyName || sourceFolder.localizedName : "none";
    util.debugMsgAndFolders(
      "sourceFolder",
      srcName,
      targetFolder,
      firstMessage.msgHeader,
      filterAction
    );
    // Force always refresh Headers - we need to clone all messages for reliable filter building (parse group of emails)
    // refresh message headers

    if (!isMsgContext) {
      if (!this.refreshHeaders(messageList, targetFolder, sourceFolder)) {
        util.logDebugOptional(
          "createFilter.exec",
          "createFilterQuickFilterExec() refreshHeaders failed. calling rerun()",
          messageList
        );
        return rerun("targetFolder Database not ready");
      }
    }

    // util.closeTempFolderTab(); // tidy up if it was necessary
    let messageDb = targetFolder.msgDatabase;

    /************* SOURCE FOLDER VALIDATION  ********/
    if (sourceFolder) {
      const srcName = sourceFolder.prettyName || sourceFolder.localizedName;
      const templateName = quickFilters.Preferences.getCurrentFilterTemplate();
      util.logDebugOptional(
        "createFilter",
        ` Starting source folder validation for ${srcName}\n` +
          ` current template: "${templateName}"\n`
      );

      if (sourceFolder.server) {
        if (!sourceFolder.server.canHaveFilters) {
          util.logDebug("sourceFolder.server cannot have filters!");
          util.logDebug("sourceFolder=" + sourceFolder);
          util.logDebug("sourceFolder.server=" + sourceFolder.server);
          const serverName = sourceFolder.server.name ? sourceFolder.server.name : "unknown";
          util.logDebug("sourceFolder.server.name=" + serverName);
          const wrn = util.getBundleString(
            "createFilter.warning.canNotHaveFilters",
            "The account ({1}) cannot have filters."
          );
          await util.popupAlert(wrn.replace("{1}", serverName));
          this.promiseCreateFilter = false;
          util.logDebugOptional(
            "createFilter.exec",
            "createFilterQuickFilterExec() early return - sourceFolder.server cannot have filters",
            sourceFolder
          );
          return false;
        }
      } else {
        util.logDebug("sourceFolder has no server!");
        util.logDebug("sourceFolder=" + sourceFolder);
        util.logDebug(`sourceFolder.prettyName=${srcName}`);
        if (srcName) {
          let wrn = util.getBundleString(
            "createFilter.warning.noServer",
            "Folder ({1}) does not have a server."
          );
          await util.popupAlert(wrn.replace("{1}", srcName));
        }
        util.logDebugOptional(
          "createFilter.exec",
          "createFilterQuickFilterExec() early return - sourceFolder has no server",
          sourceFolder
        );        
        this.promiseCreateFilter = false;
        return false;
      }

      util.logDebugOptional(
        "createFilter",
        `Validation passed: server of sourceFolder ${srcName} can have filters`
      );
      if (!quickFilters.Util.AssistantActive) {
        this.promiseCreateFilter = false;
        return -2;
      }
    } else {
      util.logDebugOptional("createFilter", "no sourceFolder: checking server...");
      // we need an (synchronous?) way of determining the source folder (current inbox?)
      // a dialog with an account dropdown would probably be the best thing.
      let server = targetFolder.server;
      if (!server) {
        this.promiseCreateFilter = false;
        return -3;
      }
      util.logDebugOptional("createFilter", "no sourceFolder: checking server.rootFolder...");
      let root = server.rootFolder;
      if (!root) {
        this.promiseCreateFilter = false;
        return -4;
      }

      isFromMessageContext = true;
      // sourceFolder - determine from message has priority
      let sF = this.getSourceFolder(firstMessage.msgHeader);
      if (sF) {
        sourceFolder = sF;
      }

      // fallback: determine the inbox for target folder
      /******** v v v OBSOLETE code???  v v v  [[[ ********/
      // Note: the following code works for old versions of Thunderbird (38.8), so we are leaving it in
      if (!sourceFolder && root.hasSubFolders) {
        util.logDebugOptional("createFilter", "no sourceFolder: root.hasSubFolders ");
        // unfortunately, Postbox doesn't define subFolders of nsIMsgFolder
        if (typeof root.subFolders !== "undefined") {
          let sF = quickFilters.Shim.findInboxFromRoot(root, fflags);
          if (sF) {
            sourceFolder = sF;
          }
        } else if (root.GetSubFolders) {
          // Postbox - mailCommands.js:879
          let iter = root.GetSubFolders();
          while (true) {
            try {
              let folder = iter.currentItem();
              if (folder.getFlag && folder.getFlag(fflags.Inbox)) {
                const fName = folder.prettyName || folder.localizedName;
                util.logDebugOptional("createFilter", "sourceFolder: determined Inbox " + fName);
                sourceFolder = folder;
                break;
              }
              iter.next();
            } catch {
              break;
            }
          }
        } else {
          util.logDebugOptional(
            "createFilter",
            "no sourceFolder: root has no subFolders or method for getting them"
          );
        }
      }
      /******** ^ ^ ^ OBSOLETE code???  ^ ^ ^ ]]] ********/
    }

    if (!sourceFolder) {
      let txtMessage =
        "Sorry but I cannot determine the original folder (SourceFolder) for this Message.\n" +
        "Filter creation had to be abandoned.";
      await util.popupAlert(txtMessage);
      util.logDebug(txtMessage);
      this.promiseCreateFilter = false;
      return -5;
    }
    // allow moving mails from one Inbox to another/
    // mail has not been moved here - likely this filter will be about tagging or other actions, not moving mail!
    // [issue 140] allow moving mails to another Inbox
    /* REMOVED 
      (filterAction &&
          filterAction != Ci.nsMsgFilterAction.CopyToFolder &&
          filterAction != Ci.nsMsgFilterAction.MoveToFolder)

      because it will disable folder target if an email is "starred" or "flagged"
    */
    if (
      sourceFolder.URI == targetFolder.URI ||
      targetFolder.getFlag(fflags.Drafts) ||
      targetFolder.getFlag(fflags.SentMail) ||
      targetFolder.getFlag(fflags.Newsgroup) ||
      targetFolder.getFlag(fflags.Queue) ||
      targetFolder.getFlag(fflags.Templates)
    ) {
      // should at least apply to Inbox, Sent, Drafts. we can do some special checking if this is not the case...
      await prefs.setMoveFolderAction(false);
    } else {
      await prefs.setMoveFolderAction(true);
      // filterAction = Ci.nsMsgFilterAction.MoveToFolder; // we need to assume this in order to merge!
    }
    let msg;

    /************* MESSAGE PROCESSING  ********/
    try {
      let messageHeader;
      // for the moment, let's only process the first element of the message Id List;
      if (messageList.length) {
        let messageId;
        util.logDebugOptional("createFilter", "messageList.length = " + messageList.length);
        messageHeader = isMsgContext ? firstMessage.msgHeader : firstMessage.msgClone;
        messageId = isMsgContext ? null : firstMessage.messageId;
        if (!isFromMessageContext) {
          if (!messageId) {
            let wrn = util.getBundleString(
              "createFilter.warning.noMessageId",
              "Failed to create Filter - could not retrieve message id for the first element of the messages list!\n" +
                "Consider running the Repair Folder command."
            );
            await util.popupAlert(wrn);
            this.promiseCreateFilter = false;
            return -1;
          }
          if (messageDb) {
            // important fix for new Postbox:
            if (!messageHeader || !firstMessage.msgClone.initialized) {
              messageHeader = messageDb.getMsgHdrForMessageID(messageId);
            }
          } else {
            // Postbox ??
            try {
              util.logDebugOptional(
                "createFilter",
                "no messageDb for folder, using original message header..."
              );
              messageHeader = firstMessage.msgClone;
            } catch (e) {
              let wrn = util.getBundleString(
                "createFilter.warning.noMessageDb",
                "Cannot access message database for folder {1}"
              );
              const fName = targetFolder?.prettyName || targetFolder?.localizedName || "unknown";
              await util.popupAlert(wrn.replace("{1}", fName) + "\n" + e);
              this.promiseCreateFilter = false;
              return null;
            }
          }
        }

        if (!messageHeader) {
          util.logDebug(
            "Cannot get messageHeader for messageId [" + messageId + "]- attempting rerun()..."
          );
          return rerun("no message header");
        }
        msg = messageHeader; //.QueryInterface(Ci.nsIMsgDBHdr);
        if (!msg) {
          util.logDebug("No msg from messageHeader - attempting rerun()...");
          return rerun("no nsIMsgDBHdr from messageHeader");
        }
        if (msg.messageId != firstMessage.messageId) {
          util.logDebug(
            "MessageId mismatch! Email was moved, invalidating msgHeader.messageId." +
              "\n  Before moving: messageId = " +
              firstMessage.messageId +
              "\n  After moving: messageId = " +
              msg.messageId
          );
        }
      }

      // -----------------------------------------------------------------------
      // -----------------------------------------------------------------------
      //   DA  GEHT'S WEITER!
      if (msg) {
        let key = msg.messageKey;
        util.logDebugOptional("createFilter", "got msg; messageKey=" + key);

        // some of the fields are not filled, so we need to go to the db to get them
        // let msgHdr = targetFolder.msgDatabase.GetMsgHdrForKey(key); // .QueryInterface(Ci.nsIMsgDBHdr);
        // default filter name = name of target folder
        util.debugMsgAndFolders("messageKey", key, targetFolder, msg, filterAction);
        let hdrParser = MailServices.headerParser; // nsIMsgHeaderParser
        if (hdrParser && hdrParser.extractHeaderAddressMailboxes) {
          util.logDebugOptional("createFilter", "parsing msg header...");
          emailAddress = this.parseHeader(hdrParser, msg.author);
          ccAddress = this.parseHeader(hdrParser, msg.ccList);
          bccAddress = this.parseHeader(hdrParser, msg.bccList);
          util.logDebugOptional(
            "createFilter",
            `emailAddress = ${emailAddress}, ` +
              `ccAddress = ${ccAddress || "N/A"}, ` +
              `bccAddress = ${bccAddress || "N/A"}`
          );
          util.logDebugOptional("createFilter", "message header parsed.");
        } else {
          // exception
          util.logHighlightDebug(
            "createQuickFilterExec() Problem:",
            util.debugStyleWarning,
            "MISSING or incomplete MailServices.headerParser:\nEarly Exit!",
            hdrParser
          );          
          this.promiseCreateFilter = false;
          return 0;
        }

        let previewText = msg.PreviewText || ""; //  msg.getStringProperty('preview');
        util.logDebugOptional("createFilter", `previewText=${previewText || "(empty)"}`);

        /***************  USER INTERFACE  **************/
        if (emailAddress) {
          let theDate = "none";
          if (msg.date) {
            // from API: no dateInSeconds
            const dt = msg.dateInSeconds ? new Date(msg.dateInSeconds * 1000) : msg.date;

            theDate =
              `${dt.getDate()}/` +
              `${dt.getMonth() + 1}/` +
              `${dt.getFullYear()} ` +
              `${dt.getHours()}:` +
              `${dt.getMinutes()}:` +
              `${dt.getSeconds()}`;
          }

          let preview = {
            author: emailAddress,
            lines: msg.lineCount,
            recipients: msg.mime2DecodedRecipients || msg.recipients,
            subject: msg.mime2DecodedSubject || msg.subject,
            date: theDate,
            msgCount: messageList.length,
          };
          let paramsForWindow = {
            answer: null,
            selectedMergedFilterIndex: -1,
            cmd: "new",
            preview: preview,
          };
          /** we have retrieved the message and got the necessary information that it is a 
              suitable candidate to create a filter from, now select a template
              => quickFilters.Assistant.loadAssistant() is called
              **/
          // We have to do prefill filter so we are going to launch the
          // filterEditor dialog and prefill that with the emailAddress.
          const firstActionOnly = prefs.getBoolPref("assistant.merge.firstActionOnly");
          filtersList = sourceFolder.getEditableFilterList(msgWindow);
          // we can clone a new nsIMsgFilterList that has matching target folders.
          let matchingFilters = [];
          for (let f = 0; f < filtersList.filterCount; f++) {
            const aFilter = filtersList.getFilterAt(f); // nsIMsgFilter
            let bounds = firstActionOnly ? 1 : aFilter.actionCount;

            // make a list of filters with matching primary action
            // see https://udn.realityripple.com/docs/Mozilla/Tech/XPCOM/Reference/Interface/nsIMsgRuleAction
            for (let i = 0; i < bounds; i++) {
              let primaryAction;
              try {
                primaryAction = aFilter.getActionAt(i);
              } catch {
                util.logDebug(
                  "Check for merging - omitting Filter because action cannot be retrieved: " +
                    aFilter.filterName
                );
                continue;
              }
              if (!primaryAction) {
                continue;
              }
              // Only consider actions matching the requested filterAction
              if (primaryAction.type !== filterAction) {
                continue;
              }
              switch (primaryAction.type) {
                case Ci.nsMsgFilterAction.MoveToFolder:
                case Ci.nsMsgFilterAction.CopyToFolder:
                  if (primaryAction.targetFolderUri) {
                    util.logDebugOptional(
                      "merge.detail",
                      "Checking Filter " +
                        aFilter.filterName +
                        " - target folder = " +
                        primaryAction.targetFolderUri
                    );
                    if (primaryAction.targetFolderUri == targetFolder.URI) {
                      matchingFilters.push(aFilter);
                      util.logDebugOptional(
                        "merge,merge.detail",
                        "======================= MERGE MATCH (folder) ===================\n" +
                          "  Found filter [" +
                          aFilter.filterName +
                          "] merging match target folder. ADDING TO matchingFilters."
                      );
                    }
                  }
                  break;
                case Ci.nsMsgFilterAction.AddTag:
                  // filterActionExt = newFlag parameter of  OnItemPropertyFlagChanged: count of tags added.
                  // this is unspecific so we need to guess
                  // [Bug 26545] Filter Merge not working
                  if (filterActionExt) {
                    let kw = msg.getStringProperty
                      ? msg.getStringProperty("keywords")
                      : msg.Keywords;
                    if (kw.indexOf(primaryAction.strValue) >= 0) {
                      matchingFilters.push(aFilter);
                      util.logDebugOptional(
                        "merge,merge.detail",
                        "======================= MERGE MATCH (tag) ===================\n" +
                          "Found filter [" +
                          aFilter.filterName +
                          "] merging match tag: " +
                          primaryAction.strValue
                      );
                    }
                  }
                  break;
                case Ci.nsMsgFilterAction.Delete:
                  matchingFilters.push(aFilter);
                  break;
                case Ci.nsMsgFilterAction.Custom:
                  if (
                    filterActionExt == "Archive" &&
                    primaryAction.customId == "filtaquilla@mesquilla.com#archiveMessage"
                  ) {
                    matchingFilters.push(aFilter);
                    util.logDebugOptional(
                      "merge,merge.detail",
                      "======================= MERGE MATCH (custom) ===================\n" +
                        "  Found filter [" +
                        aFilter.filterName +
                        "] merging match custom action Archiving (FiltaQuilla) ADDING TO matchingFilters."
                    );
                  }
              }
              if (matchingFilters.includes(aFilter)) {
                break;
              } // stop checking remaining actions for this filter
            }
          }
          // **************************************************************
          // *******   SYNCHRONOUS PART: Shows Filter Assistant!    *******
          // **************************************************************

          let isCancelled = false;
          let selectedMergedFilterIndex = -1;
          if (quickFilters.Preferences.isAssistantModeHTML) {
            const requestId = util.createUniqueId("assistant_"); // e.g. timestamp or UUID
            util.logHighlightDebug(
              "HTML Assistant",
              util.debugStyleImportant,
              `Request Id: ${requestId}`
            );
            let theContext = params.context || "createQuickFilterExec (Generic)";
            if (params.isMsgContext && !params.context) {
              theContext = "fromMessageContext";
            }
            const backgroundCallObject = {
              func: "quickFiltersAssistant",
              context: theContext,
              preview: preview || null,
              requestId,
              selectedApiMessages: params.selectedApiMessages || [],
              movePreview: params.movePreview || null,
            };
            if (params?.cmd) {
              backgroundCallObject.cmd = params.cmd; // "new" or "merge"
            }
            // add the new filter parameters
            backgroundCallObject.filterAction = params.filterAction || null;
            backgroundCallObject.filterActionExt = params.filterActionExt || null;
            if (params.messageList) {
              for (const m of params.messageList) {
                try {
                  //[issue 364] - msgHeader is stale when moving to local folder, it has the original folder
                  const apiMsg = await quickFilters.Util.messageManager.convert(
                    m.msgHeader
                  );
                  util.logDebugOptional("assistant.msg", `Preview conversion: request=${requestId}, apiId=${apiMsg?.id}, type=${typeof apiMsg?.id}, headerId=${m.messageId}, time=${Date.now()}`);
                  if (!apiMsg) {
                    console.warn(
                      `Could not convert msgHeader[${m.messageId}] to MessageHeader; retaining legacy preview metadata.`,
                      m.msgHeader
                    );
                  }

                  if (apiMsg?.id &&
                    backgroundCallObject.selectedApiMessages.some(
                      (msg) => msg.messageId === apiMsg.id
                    )
                  ) {
                    continue;
                  } // avoid duplicates

                  const header = m.msgHeader;
                  const fallbackDate = header?.dateInSeconds
                    ? new Date(header.dateInSeconds * 1000).toISOString()
                    : "";
                  backgroundCallObject.selectedApiMessages.push({
                    messageId: apiMsg?.id ?? null,
                    ...(apiMsg?.folder ? {
                      folder: {
                        accountId: apiMsg.folder.accountId,
                        path: apiMsg.folder.path,
                      },
                    } : {}),
                    fallback: {
                      flagged: header?.isFlagged === true,
                      author: header?.mime2DecodedAuthor || header?.author || "",
                      recipients: header?.mime2DecodedRecipients || header?.recipients || "",
                      subject: header?.mime2DecodedSubject || header?.subject || "",
                      date: fallbackDate,
                    },
                  });
                } catch (ex) {
                  console.error("Failed to convert legacy message:", ex);
                  // A header Message-ID is not a MailExtension message ID.
                }
              }
            }
            const addFolder = quickFilters.Util.addFolderToAssistantParams;
            addFolder(backgroundCallObject, "sourceFolder", sourceFolder);
            addFolder(backgroundCallObject, "targetFolder", targetFolder);

            quickFilters._pendingAssistantRequests = quickFilters._pendingAssistantRequests || {};

            const assistantResultPromise = new Promise((resolve) => {
              quickFilters._pendingAssistantRequests[requestId] = resolve;
            });

            quickFilters.Util.logDebugOptional(
              "buildFilter",
              `Calling background with function: ${backgroundCallObject.func}\n` +
                `Current template: "${quickFilters.Preferences.getCurrentFilterTemplate()}"`,
              backgroundCallObject
            );


            quickFilters.Util.notifyTools.notifyBackground(backgroundCallObject);
            // we need to block for the background call to return

            /***** waiting for background quickFiltersAssistant to resolve the promise through passed through requestId ****/
            const resultData = await assistantResultPromise;
            if (resultData.result === "cancelled") {
              isCancelled = true;
              quickFilters.Util.logDebug("Filter creation cancelled");
            }
            params = resultData.params;
            // make sure selectedMergedFilterIndex is correct
            let mergedFilter = params?.mergeFilter;
            if (
              !isCancelled &&
              mergedFilter &&
              mergedFilter.index >= 0 &&
              mergedFilter.index < matchingFilters.length
            ) {
              quickFilters.Util.logDebug("Filter assistant returned these params: ", params);
              quickFilters.Util.logDebugOptional(
                "buildFilter",
                `Returned from background:\n` +
                  `Current template: "${quickFilters.Preferences.getCurrentFilterTemplate()}"`,
                  resultData
              );
              selectedMergedFilterIndex = params.mergeFilter.index;
              const fName = params.mergeFilter.filterName;
              // sanity check filter name
              if (matchingFilters[selectedMergedFilterIndex].filterName == fName) {
                quickFilters.Util.logDebug(
                  `Successfully matched XPCOM filter[${selectedMergedFilterIndex}] by name:${fName}`
                );
              } else {
                const xpcomIndex = matchingFilters.findIndex((f) => f.filterName === fName);
                quickFilters.Util.logDebug(
                  `Found a different filter index for xpcom filter [${xpcomIndex}] : ${fName}`
                );
                if (xpcomIndex >= 0) {
                  selectedMergedFilterIndex = xpcomIndex;
                }
              }
            }
          } else {
            // LEGACY CODE
            const win = await window
              .openDialog(
                "chrome://quickfilters/content/filterTemplate.xhtml",
                "quickfilters-filterTemplate",
                "chrome,titlebar,alwaysRaised,modal,resizable,cancel,extra1,extra2,centerscreen",
                paramsForWindow,
                matchingFilters
              )
              .focus(); // pass array of matching filters as additional arg

            quickFilters.Util.logDebug("After openDialog - filterTemplate.xhtml", {
              win: win,
              p: paramsForWindow,
            });
            params = paramsForWindow;
            isCancelled = !params.answer;
            selectedMergedFilterIndex = params.selectedMergedFilterIndex;
            if (
              !isCancelled &&
              typeof params.template === "string" &&
              params.template.trim()
            ) {
              await prefs.setCurrentFilterTemplate(params.template);
            }
          }

          // user cancels:
          if (isCancelled) {
            matchingFilters.length = 0; // clear array
            this.promiseCreateFilter = false;
            util.logDebugOptional("createFilter","User Cancelled. return 0");
            return 0;
          }

          // let's make this asynchronous also (so we can rerun it) - make sure to reset promiseCreateFilter when it finishes!
          quickFilters.Worker.reRunCount = 0;
          const theBuild = {
            sourceFolder: sourceFolder,
            targetFolder: targetFolder,
            messageList: messageList,
            messageDb: messageDb,
            filterAction: filterAction,
            matchingFilters: matchingFilters,
            filtersList: filtersList,
            mergeFilterIndex: selectedMergedFilterIndex, // is there an existing filter selected for merging? -1 for none
            emailAddress: emailAddress,
            ccAddress: ccAddress,
            bccAddress: bccAddress,
            filterActionExt: filterActionExt,
            isMsgContext: isMsgContext,
            template: typeof params?.template === "string" && params.template.trim() ? params.template : null,
          };
          await this.buildFilter(theBuild);
        } else {
          // just launch filterList dialog
          quickFilters.Worker.openFilterList(false, sourceFolder);
        }
      } else {
        util.logDebugOptional("createFilter", "no message found to set up filter");
      }

      util.logDebugOptional("createFilter.exec", "createFilterQuickFilterExec() returns 1 (success)");
      this.promiseCreateFilter = false;
      return 1; // success
    } catch (e) {
      util.logException(
        "createFilterQuickFilterExec() threw an exception - returning -1",
        e
      );        
      alert("Exception in quickFilters.Worker.createFilter: " + e.message);
      this.promiseCreateFilter = false;
      return -1;
    }
  },

  // buildParams
  /*
  {
    sourceFolder, 
    targetFolder, 
    messageList, 
    messageDb, 
    filterAction, 
    matchingFilters, 
    filtersList, 
    mergeFilterIndex, 
    emailAddress, 
    ccAddress, 
    bccAddress,   --- NOT USED?? (not useful)
    filterActionExt
  }
  */
  buildFilter: async function (buildParams) {
    const Ci = Components.interfaces,
      util = quickFilters.Util,
      prefs = quickFilters.Preferences;

    var { MailServices } = ChromeUtils.importESModule("resource:///modules/MailServices.sys.mjs");

    util.logDebugOptional("buildFilter", "buildFilter() called with params: ", buildParams);

    function addTerm(target, term) {
      // avoid duplicate:
      if (util.checkExistsTerm(target.searchTerms, term)) {
        util.logToConsole(
          "Not adding already existing term to avoid duplicate: " + term.termAsString
        );
        return false;
      }
      var insertOnTop = prefs.getBoolPref("searchterm.insertOnTop"); // for later

      let origLength = target.searchTerms.length;

      if (isMerge && origLength) {
        let bGrouping = target.searchTerms[0].beginsGrouping,
          doAppend = !insertOnTop;

        try {
          if (insertOnTop) {
            // not supported right now, we user to do: searchTerms.insertElementAt(term, 0)
            // [issue 170] Merge Rules: Adding rules on top doesn't work anymore.
            //             we need to force cloning the array and then write it back across the XPCOM boundaries
            let terms = target.searchTerms; // the getter clones the array.

            if (bGrouping) {
              // does the term need to be included in the first ( group )? Then transfer parentheses.
              term.beginsGrouping = bGrouping;
              terms[0].beginsGrouping = typeof term.beginsGrouping == "number" ? 0 : false; // Betterbird stores number of parentheses
            }
            term.booleanAnd = terms[0].booleanAnd;
            terms.splice(0, 0, term);

            target.searchTerms = terms; // write back!
          }
        } catch (ex) {
          doAppend = true; // need to append (and maybe restore first item)
          if (insertOnTop) {
            util.logException("Could not insert term at top - appending to end instead.", ex);
          }
        } finally {
          if (origLength == target.searchTerms.length) {
            // inserting on top failed but didn't throw
            doAppend = true;
          }
          if (doAppend) {
            if (bGrouping != target.searchTerms[0].beginsGrouping) {
              // may have to restore overwritten grouping of first element
              target.searchTerms[0].beginsGrouping = bGrouping;
            }
            let eGrouping = target.searchTerms[target.searchTerms.length - 1].endsGrouping;
            if (eGrouping) {
              term.endsGrouping = target.searchTerms[target.searchTerms.length - 1].endsGrouping;
              target.searchTerms[target.searchTerms.length - 1].endsGrouping =
                typeof term.beginsGrouping == "number" ? 0 : false;
            }
            term.booleanAnd = target.searchTerms[target.searchTerms.length - 1].booleanAnd;
            target.appendTerm(term); // needs to be tested in Betterbird!
          }
        }
      } else {
        target.appendTerm(term);
      }
      return true;
    }

    function createTerm(filter, attrib, op, val, customId) {
      // if attrib = custom?
      // https://developer.mozilla.org/en-US/docs/Mozilla/Tech/XPCOM/Reference/Interface/nsIMsgSearchTerm
      let searchTerm = filter.createTerm(),
        value = searchTerm.value; // Ci.nsIMsgSearchValue
      searchTerm.attrib = attrib;
      searchTerm.op = op;
      searchTerm.booleanAnd = false;
      value.attrib = searchTerm.attrib;
      value.str = val;
      searchTerm.value = value;
      if (customId) {
        searchTerm.customId = customId;
      }
      return searchTerm;
    }

    function createTermList(
      array,
      targetFilter,
      attrib,
      operator,
      excludeAddressList,
      excludedAddresses,
      domainSwitch,
      customId
    ) {
      const isRemoval = quickFilters.Preferences.getBoolPref("newfilter.removeOwnAddresses");
      let TA = Ci.nsMsgSearchAttrib;
      for (let counter = 0; counter < array.length; counter++) {
        try {
          let trmValue = array[counter];
          trmValue = trmValue.trim().toLowerCase(); // make sure we also cover manually added addresses which might be cased wrongly
          let isAddress =
            attrib == TA.To || attrib == TA.CC || attrib == TA.Sender || attrib == TA.Custom;

          if (isAddress) {
            trmValue = util.extractEmail(trmValue, domainSwitch);
          }

          if (isRemoval && isAddress && excludeAddressList.indexOf(trmValue) >= 0) {
            if (excludedAddresses.indexOf(trmValue) < 0) {
              // avoid duplicates in exclusion list!
              excludedAddresses.push(trmValue);
              util.logDebugOptional(
                "template.multifrom",
                `Excluded from multiple(from) filter: ${trmValue}`
              );
            }
          } else {
            let term = createTerm(targetFilter, attrib, operator, trmValue, customId);
            addTerm(targetFilter, term);
          }
        } catch (ex) {
          util.logException("buildFilter().createTermList() appending term failed: ", ex);
        }
      }
    }

    function getAllTags() {
      let tagService = MailServices.tags; // nsIMsgTagService
      return tagService.getAllTags({});
    }

    function getTagsFromMsg(tagArray, msg) {
      let tagKeys = {};
      for (let ta = 0; ta < tagArray.length; ta++) {
        let tagInfo = tagArray[ta];
        if (tagInfo.tag) {
          tagKeys[tagInfo.key] = true;
        }
      }

      let kw = msg.getStringProperty ? msg.getStringProperty("keywords") : msg.Keywords,
        tagKeyArray = kw.split(" "),
        // attach legacy label to the front if not already there
        label = msg.label;
      if (label) {
        let labelKey = "$label" + label;
        if (tagKeyArray.indexOf(labelKey) < 0) {
          tagKeyArray.unshift(labelKey);
        }
      }

      // Rebuild the keywords string with just the keys that are actual tags or
      // legacy labels and not other keywords like Junk and NonJunk.
      // Retain their order, though, with the label as oldest element.
      for (let i = tagKeyArray.length - 1; i >= 0; --i) {
        if (!(tagKeyArray[i] in tagKeys)) {
          // remove non-tag key
          tagKeyArray.splice(i, 1);
        }
      }
      return tagKeyArray;
    }

    function getMailKeyword(subject) {
      if (!subject) {
        return "";
      }

      if (quickFilters.Preferences.getBoolPref("subjectDisableKeywordsExtract")) {
        return subject;
      }

      // Match all square-bracketed topics
      let matches = subject.match(/\[[^\]]+\]/g);
      if (matches && matches.length) {
        const topic = matches.join(" ");
        util.logDebugOptional("createFilter", `subject parsed: ${topic}`);
        return topic;
      }

      // Optionally, same for curly braces
      // In JavaScript regex, inside a character class [...] the only characters that need escaping are ], \, ^, and -
      //     hence first } is not escaped
      matches = subject.match(/\{[^}]+\}/g);
      if (matches && matches.length) {
        const topic = matches.join(" ");
        util.logDebugOptional("createFilter", `subject parsed: ${topic}`);
        return topic;
      }

      let blacklistStr = prefs.getStringPref("naming.subject.blacklist") || "";
      let blacklist = blacklistStr
        .toLowerCase()
        .split(",")
        .map((s) => s.trim())
        .filter((item) => !!item);

      let cleanSubject = subject;

      // remove multi-word blacklist entries first
      for (let blk of blacklist) {
        if (!blk) {
          continue;
        }
        const pattern = new RegExp(`\\b${blk}\\b`, "gi");
        cleanSubject = cleanSubject
          .replace(pattern, "")
          .replace(/\s{2,}/g, " ")
          .trim();
      }

      let subjectlist = cleanSubject.split(/\s+/);
      if (subjectlist.length < 2) {
        return cleanSubject;
      }
      let result = [];
      const END_PUNCT = /[.;!?]+$/;
      for (let s of subjectlist) {
        const token = s.toLowerCase().replace(END_PUNCT, "");
        if (!blacklist.includes(token)) {
          result.push(s);
        }
      }
      if (!result.length) {
        return cleanSubject.trim() || subject;
      }
      const finalSubject = result.join(" ");

      util.logDebugOptional(
        "createFilter",
        `subject parsed: ${subject}\nCleaned subject: ${finalSubject}`
      );
      return finalSubject;
    }

    function getCommonSubjectStart(
      topics,
      {
        minWords = 3, // minimum number of words
        minLength = 1, // minimum length per word
      } = {}
    ) {
      if (!topics || topics.length < 2) {
        return "";
      } // only makes sense for multiple topics

      const wordArrays = topics.map((t) => t.split(/\s+/));
      let prefix = [];
      let i = 0;

      while (i < 200) {
        // or until we run out of words
        const currentWords = wordArrays.map((words) => words[i]);

        if (currentWords.includes(undefined)) {
          break;
        }
        const first = currentWords[0];
        // 1. all subjects must share the same word
        if (!currentWords.every((w) => w === first)) {
          break;
        }
        // 2. filter out short words (Re, FW, etc.) - only when filter naming.
        if (first.length < minLength) {
          break;
        }
        // 3. accept this word as part of the common prefix
        prefix.push(first);
        i++;
      }

      const result = prefix.join(" ");
      if (prefix.length < minWords) {
        return "";
      } // too short
      return result;
    }

    function trimWithEllipsis(str, maxLen) {
      if (!str) {
        return "";
      }
      str = str.trim();
      if (str.length <= maxLen) {
        return str;
      }
      return str.substring(0, maxLen - 1) + "…";
    }

    // pass in subject line(s) from email(s)
    // creates a truncated string suitable for filter naming!
    function buildTopicSuffix(topicList) {
      // truncate very long words / subject lines
      const MAX_ITEM_LEN = 16;
      const MAX_SUBJECT_LEN = 80;

      if (!topicList || !topicList.length) {
        return "";
      }

      // flatten all topic strings into individual words
      let words = topicList.flatMap((subj) => subj.split(/\s+/));

      // truncate individual words
      let parts = words.map((t) => trimWithEllipsis(t, MAX_ITEM_LEN));
      let result = parts.join(" ");
      return trimWithEllipsis(result, MAX_SUBJECT_LEN);
    }

    /** buildFilter: declarations **/
    const nsMsgFilterType = Ci.nsMsgFilterType,
      nsMsgFilterAction = Ci.nsMsgFilterAction,
      folderName = buildParams.targetFolder.prettyName || buildParams.targetFolder.localizedName,
      tagArray = getAllTags(),
      TypeAttrib = Ci.nsMsgSearchAttrib,
      TypeOperator = Ci.nsMsgSearchOp;

    let isMerge = false,
      filterName = "{1}",
      targetFilter,
      msgKeyArray,
      addressArray = [],
      folderNamesAdded = 0;

    // user has selected a template which is stored in a pref string.
    // this can be one of the following values:
    //
    // quickFilterCustomTemplate:XXX  (unique filter name)
    // [issue 383] prefer the assistant-selected value when it is supplied directly,
    // and only fall back to the cached preference if no explicit template was passed.
    const explicitTemplate = buildParams?.template;
    let template =
      typeof explicitTemplate === "string" && explicitTemplate.trim()
        ? explicitTemplate
        : prefs.getCurrentFilterTemplate();
    if (typeof template !== "string" || template.trim() === "") {
      util.logHighlightDebug(
        "buildFilter",
        util.debugStyleWarning,
        "Template preference is empty or invalid; leaving it unset for diagnosis.",
        template
      );
      template = "";
    }
    util.logDebugOptional("buildFilter", `Using template: ${template}`);
    let customTemplate = null,
      customFilter = null;
    let searchTerm; // helper variables for creating filter terms
    if (template.startsWith("quickFilterCustomTemplate")) {
      customTemplate = template;
      template = "custom";

      const localFolder = util.getMsgFolderFromUri("mailbox://nobody@Local%20Folders"),
        localFolderList = localFolder.getEditableFilterList(null),
        filterCount = localFolderList.filterCount;
      for (let i = 0; i < filterCount; i++) {
        let filter = localFolderList.getFilterAt(i);
        if (customTemplate == filter.filterName) {
          customFilter = filter;
          break;
        }
      }
      util.logDebugOptional("buildFilter", `${filterCount} custom Template Filters found`);
    }

    // create new filter or load existing filter?
    if (buildParams.mergeFilterIndex >= 0) {
      targetFilter = buildParams.matchingFilters[buildParams.mergeFilterIndex];
      isMerge = true;
      util.logDebugOptional(
        "buildFilter",
        `Merging preselected from merge index [${buildParams.mergeFilterIndex}] with filter: ${targetFilter.filterName}`
      );
    } else {
      targetFilter = buildParams.filtersList.createFilter(folderName);
    }
    while (buildParams.matchingFilters.length) {
      buildParams.matchingFilters.pop();
    }

    // for safety let's refresh the headers now that the target folder has "settled".
    if (
      !buildParams.messageList[0].msgClone ||
      buildParams.messageList[0].msgClone.messageId != buildParams.messageList[0].messageId
    ) {
      if (
        quickFilters.Worker.reRunCount < 5 &&
        !this.refreshHeaders(
          buildParams.messageList,
          buildParams.targetFolder,
          buildParams.sourceFolder
        )
      ) {
        let delay = prefs.getIntPref("refreshHeaders.wait");
        util.logDebugOptional(
          "buildFilter",
          `buildFilter(S{buildParams.sourceFolder.name}) - failed refreshHeader, retrying..[${quickFilters.Worker.reRunCount}]`
        );

        window.setTimeout(function () {
          quickFilters.Worker.buildFilter(buildParams);
        }, delay);
        quickFilters.Worker.reRunCount++;
        return;
      }
    }
    let msg = buildParams.messageList[0].msgClone,
      // prepare stop list: my own email addresses shall not be added to the filter conditions (e.g. I am in cc list etc.)
      myMailAddresses = util.getIdentityMailAddresses(),
      excludedAddresses = [];

    util.logDebugOptional(
      "buildFilter",
      `build name for filter action: ${buildParams.filterAction}`
    );
    switch (buildParams.filterAction) {
      case nsMsgFilterAction.MoveToFolder:
      case nsMsgFilterAction.CopyToFolder:
        filterName = filterName.replace("{1}", folderName);
        folderNamesAdded++;
        break;
      case nsMsgFilterAction.MarkFlagged:
        filterName = filterName.replace("{1}", folderName + " ⭐");
        folderNamesAdded++;
        break;
      case nsMsgFilterAction.AddTag:
        {
          msgKeyArray = getTagsFromMsg(tagArray, msg);
          // -- Now try to match the search term
          //createTerm(filter, attrib, op, val)

          let sTags = "";
          if (buildParams.filterActionExt) {
            let newTag = tagArray.find((t) => t.key == buildParams.filterActionExt);
            sTags = newTag ? newTag.tag : buildParams.filterActionExt;
          } else {
            for (let i = msgKeyArray.length - 1; i >= 0; --i) {
              for (let ti = 0; ti < tagArray.length; ti++) {
                let tagInfo = tagArray[ti];
                if (tagInfo.key === msgKeyArray[i]) {
                  sTags += tagInfo.tag + " ";
                }
              }
            }
          }
          filterName = filterName.replace("{1}", sTags);
        }
        break;
      case nsMsgFilterAction.Custom:
        if (buildParams.filterActionExt == "Archive") {
          if (FiltaQuilla && FiltaQuilla.Util.prefs.getBoolPref("archiveMessage.enabled")) {
            filterName = filterName.replace("{1}", "Archive");
          }
        }
        break;
      case nsMsgFilterAction.Delete:
        filterName = filterName.replace("{1}", "Delete");
        break;
      default:
        filterName = filterName.replace("{1}", folderName);
        folderNamesAdded++;
        break;
    }

    // TEMPLATES: filters
    util.logDebugOptional("buildFilter", `Applying filter template: ${template}`);
    switch (template) {
      // Based on Recipient (to) Conversation based on a Person
      case "to":
      case "replyto":
        if (template === "to") {
          buildParams.emailAddress = msg.mime2DecodedRecipients;
        } else {
          //
          let msgHdr = buildParams.messageDb.getMsgHdrForMessageID(msg.messageId);
          buildParams.emailAddress = msgHdr.getStringProperty("replyTo");
        }
      // fallthrough is intended!

      // Based on Sender (from) Conversation based on a Person
      // eslint-disable-next-line no-fallthrough
      case "from": // was "person" but that was badly labelled, so we are going to retire this string
      case "domain":
        {
          // sender ...

          // ... recipient, to get whole conversation based on him / her
          // ... we exclude "reply all", just in case; hence Is not Contains
          // [Bug 25714] Fixed two-way Addressing
          // [Bug 25876] Fixed ONE-way addressing
          let twoWayAddressing = !prefs.getBoolPref("searchterm.addressesOneWay");
          let templateAddresses = util.extractEmails(buildParams.emailAddress);
          if (template === "from" && buildParams.messageList.length > 1) {
            templateAddresses = [];
            for (const message of buildParams.messageList) {
              if (message.msgClone?.author) {
                templateAddresses.push(...util.extractEmails(this.parseHeader(MailServices.headerParser, message.msgClone.author)));
              }
            }
            if (!templateAddresses.length) {
              templateAddresses = util.extractEmails(buildParams.emailAddress);
            }
          }
          if (
            (twoWayAddressing && template != "replyto") ||
            template == "from" ||
            template == "domain"
          ) {
            // from
            addressArray = templateAddresses;
            let op = template === "domain" ? TypeOperator.EndsWith : TypeOperator.Contains;
            createTermList(
              addressArray,
              targetFilter,
              TypeAttrib.Sender,
              op,
              myMailAddresses,
              excludedAddresses,
              template === "domain"
            );
          }
          if (
            template != "domain" &&
            (twoWayAddressing || template == "to" || template == "replyto")
          ) {
            // to
            addressArray = templateAddresses;
            let theTypeAttrib = TypeAttrib.To,
              customId = null;
            if (template == "replyto") {
              theTypeAttrib = TypeAttrib.Custom; // nsIMsgSearchCustomTerm
              customId = quickFilters.CustomTermReplyTo.id;

              let filterService = MailServices.filters; // nsIMsgFilterService
              if (!filterService.getCustomTerm(customId)) {
                filterService.addCustomTerm(quickFilters.CustomTermReplyTo);
              }
            }
            createTermList(
              addressArray,
              targetFilter,
              theTypeAttrib,
              TypeOperator.Contains,
              myMailAddresses,
              excludedAddresses,
              false,
              customId
            );
          }

          if (prefs.getBoolPref("naming.keyWord")) {
            // truncate it for long cases
            filterName += " - " + buildParams.emailAddress.substr(0, 25);
          }
        }
        break;

      // Group (collects senders of multiple mails)
      case "multifrom":
        {
          if (!isMerge && buildParams.messageList.length <= 1) {
            let txtAlert = util.getBundleString(
              "createFilter.warning.minimum2Mails",
              "This template requires at least 2 mails"
            );
            await util.popupAlert(txtAlert);
            this.promiseCreateFilter = false;
            return false;
          }

          let hdrParser = MailServices.headerParser, // nsIMsgHeaderParser
            mailAddresses = []; // gather all to avoid duplicates!
          for (let i = 0; i < buildParams.messageList.length; i++) {
            // sender ...
            //let hdr = messageDb.getMsgHdrForMessageID(messageList[i].messageId);
            //msg = hdr.QueryInterface(Ci.nsIMsgDBHdr);
            msg = buildParams.messageList[i].msgClone;
            if (msg) {
              buildParams.emailAddress = this.parseHeader(hdrParser, msg.author); // assume there is always only 1 email address in author (no array expansion)
              if (myMailAddresses.indexOf(buildParams.emailAddress) >= 0) {
                // only add if not already in list!
                if (excludedAddresses.indexOf(buildParams.emailAddress) < 0) {
                  excludedAddresses.push(buildParams.emailAddress);
                  util.logDebugOptional(
                    "template.multifrom",
                    `Excluded from multiple(from) filter: ${buildParams.emailAddress}`
                  );
                }
              } else if (mailAddresses.indexOf(buildParams.emailAddress) == -1) {
                // avoid duplicates
                searchTerm = createTerm(
                  targetFilter,
                  TypeAttrib.Sender,
                  TypeOperator.Contains,
                  buildParams.emailAddress
                );
                if (addTerm(targetFilter, searchTerm)) {
                  util.logDebugOptional(
                    "template.multifrom",
                    `Added to multiple(from) filter: ${buildParams.emailAddress}`
                  );
                  mailAddresses.push(buildParams.emailAddress);
                }
              }
            }
          }
          // should this specifically add first names?
          if (!isMerge && prefs.getBoolPref("naming.keyWord")) {
            filterName += " - group ";
          }
        }
        break;

      // 2nd Filter Template: Conversation based on a Mailing list (email to fooList@bar.org [Bug 26192])
      case "maillist":
        {
          //// FROM
          // createTerm(filter, attrib, op, val)
          let hdrListId = "list-id",
            listIdValue = "",
            iCustomHdr = util.checkCustomHeaderExists(hdrListId);
          if (!iCustomHdr) {
            const txt = util.getBundleString(
              "prompt.createCustomHeader",
              "Please add the term '{1}' as a custom header to use this in a filter."
            );
            if (confirm(txt.replace("{1}", hdrListId))) {
              let searchTermList = document.getElementById("searchTermList");
              // let's only fix this if we can:
              if (searchTermList) {
                // we can only fix this if the edit filter window is opened:
                let lastId = `searchAttr${searchTermList.itemCount - 1}`, // searchAttr0 is the first search Attribute
                  lastAttr = document.getElementById(lastId);
                if (lastAttr) {
                  // contains a menulist (className = search-menulist)
                  // lastAttr.selectItem( item )
                  lastAttr.value = "-2"; // custom
                }
              }
            }

            return;
          } else {
            let msgHdr = buildParams.messageDb.getMsgHdrForMessageID(msg.messageId);
            listIdValue = msgHdr.getStringProperty(hdrListId);

            // [issue 323] "currentHeaderData is not defined"
            // listIdValue = currentHeaderData[hdrListId].headerValue;
            if (!listIdValue) {
              let uri = buildParams.targetFolder.getUriForMsg(msg);
              util.CurrentMessage = msgHdr;
              util.CurrentHeader = new quickFilters.clsGetHeaders(uri, msgHdr);
              await util.CurrentHeader.read();
              listIdValue = util.replaceReservedWords("", hdrListId);
            }
          }
          if (listIdValue) {
            // look for gViewAllHeaders
            // searchTerm = createTerm(targetFilter, typeAttrib.Custom, typeOperator.Contains, listIdValue, hdrListId);
            searchTerm = targetFilter.createTerm();
            searchTerm.op = TypeOperator.Contains;
            searchTerm.attrib = TypeAttrib.Custom;
            if ("customId" in searchTerm) {
              searchTerm.customId = iCustomHdr ? iCustomHdr.toString() : hdrListId; // Tb
            } else {
              searchTerm.attrib = iCustomHdr.toString(); // Postbox specific
            }
            if ("arbitraryHeader" in searchTerm) {
              searchTerm.arbitraryHeader = hdrListId;
            }

            let val = searchTerm.value;
            val.attrib = searchTerm.attrib; // we assume this is always a string attribute

            if (targetFilter.searchTerms.length) {
              // [issue 161]
              if (targetFilter.searchTerms[0].booleanAnd == false) {
                searchTerm.booleanAnd = false;
              }
            }

            // retrieve valueId from value!  - if the term was added as a custom term it will have an id in the attributes dropdown
            val.str = listIdValue; // copy string into val object
            searchTerm.value = val; // copy object back into
            addTerm(targetFilter, searchTerm);
          } else {
            addressArray = util.extractEmails(buildParams.emailAddress);
            createTermList(
              addressArray,
              targetFilter,
              TypeAttrib.Sender,
              TypeOperator.Contains,
              myMailAddresses,
              excludedAddresses
            );

            //// CC
            if (msg.ccList) {
              addressArray = util.extractEmails(buildParams.ccAddress);
              createTermList(
                addressArray,
                targetFilter,
                TypeAttrib.CC,
                TypeOperator.Contains,
                myMailAddresses,
                excludedAddresses
              );
            }
          }
          if (prefs.getBoolPref("naming.keyWord")) {
            filterName += " - " + buildParams.emailAddress.substr(0, 25);
          }

          util.logDebug(
            "maillist: " +
              targetFilter.searchTerms.length +
              " search term(s) added. ListId value=[" +
              listIdValue +
              "]"
          );
        }
        break;

      // 3d Filter Template: Conversation based on a Subject  (starts with [blabla])
      case "topic":
        {
          //// TO DO ... improve parsing of subject keywords
          //createTerm(filter, attrib, op, val)
          //searchTerm = createTerm(targetFilter, Ci.nsMsgSearchAttrib.Subject, Ci.nsMsgSearchOp.Contains, emailAddress);
          const topicList = []; // extracted subject fragments from selected messages (may contain duplicates)
          const finalTopics = [];
          for (let i = 0; i < buildParams.messageList.length; i++) {
            // sender ...
            //let hdr = messageDb.getMsgHdrForMessageID(messageList[i].messageId);
            //msg = hdr.QueryInterface(Ci.nsIMsgDBHdr);
            const tmsg = buildParams.messageList[i].msgClone;
            if (tmsg) {
              let topicFilter = getMailKeyword(tmsg.mime2DecodedSubject);
              if (!topicFilter) {
                continue;
              }
              topicList.push(topicFilter);
            }
          }
          let commonStart = "";
          if (topicList.length > 1 && !isMerge) {
            commonStart = getCommonSubjectStart(topicList, { minWords: 3 });
          }

          const squareBracketPrefix = /^\[[^\]]+\]$/; // matches [some thing]
          const curlyBracePrefix = /^\{[^}]+\}$/; // matches {some thing}
          const needsConfirmation =
            commonStart &&
            !(squareBracketPrefix.test(commonStart) || curlyBracePrefix.test(commonStart));

          if (needsConfirmation) {
            const preview = trimWithEllipsis(commonStart, 60);
            const txt =
              'Found subjects starting with the same text: "$prefix$"\nUse this as subject search condition?'.replace(
                "$prefix$",
                preview
              );
            const l10nTxt = util.getBundleString(
              "prompt.confirmCommonSubjectStart",
              txt,
              preview
            );
            if (confirm(l10nTxt)) {
              topicList.length = 0;
              topicList.push(commonStart);
            }
          }

          // guard against duplicates
          for (let t of topicList) {
            const norm = t.trim().toLowerCase();
            if (!finalTopics.some((ft) => ft.trim().toLowerCase() === norm)) {
              finalTopics.push(t);
            }
          }

          for (let topicFilter of finalTopics) {
            searchTerm = targetFilter.createTerm();
            searchTerm.attrib = TypeAttrib.Subject;
            searchTerm.op = TypeOperator.Contains;
            if (buildParams.messageList.length > 1) {
              searchTerm.booleanAnd = false;
            }
            if (targetFilter.searchTerms.length) {
              // [issue 161] merging breaks filter (mixed any/all!)
              if (targetFilter.searchTerms[0].booleanAnd == false) {
                searchTerm.booleanAnd = false;
              }
            }

            searchTerm.value = {
              attrib: searchTerm.attrib,
              str: topicFilter,
            };
            addTerm(targetFilter, searchTerm);
          }

          if (prefs.getBoolPref("naming.keyWord")) {
            const topics = buildTopicSuffix(finalTopics);
            if (topics) {
              filterName += " - " + topics;
            }
          }
        }
        break;

      // 4th Filter Template: Based on a Tag
      case "tag":
        // extract the tag keys from the msgHdr
        if (!msgKeyArray) {
          msgKeyArray = getTagsFromMsg(tagArray, msg);
        }
        // -- Now try to match the search term
        //createTerm(filter, attrib, op, val)
        for (let i = msgKeyArray.length - 1; i >= 0; --i) {
          searchTerm = createTerm(
            targetFilter,
            TypeAttrib.Keywords,
            TypeOperator.Contains,
            msgKeyArray[i]
          );
          addTerm(targetFilter, searchTerm);
          for (let ta = 0; ta < tagArray.length; ta++) {
            let tagInfo = tagArray[ta];
            if (tagInfo.key === msgKeyArray[i]) {
              filterName += tagInfo.tag + " ";
            }
          }
        }
        break;

      case "custom":
        {
          const namedTermsList = [];
          util.popupProFeature("customTemplate", true);
          // retrieve the name of name customTemplate
          util.slideAlert(
            `Creating Custom Filter from ${customFilter.filterName}...`,
            "quickFilters"
          );
          // 1. create new filter
          let isMergeTargetFolder =
            prefs.isMoveFolderAction && typeof buildParams?.targetFolder === "object"; // if we move to folder, remove default folder target
          util.copyActions(customFilter, targetFilter, isMergeTargetFolder);

          // 2. copy Terms, replacing all variables
          //    replaceTerms={msgHdr,messageURI} as 4th parameter is REQUIRED in order to parse all mime headers!!
          for (let i = 0; i < buildParams.messageList.length; i++) {
            msg = buildParams.messageList[i].msgClone;
            let msgUri = buildParams.messageList[i].messageURI;
            if (!msgUri && buildParams.targetFolder) {
              //use folder to retrieve URI: https://developer.mozilla.org/en-US/docs/Mozilla/Tech/XPCOM/Reference/Interface/nsIMsgFolder#getUriForMsg.28.29
              msgUri = buildParams.targetFolder.getUriForMsg(msg);
            }

            try {
              // this copy the terms from the custom filter and should resolve
              // any custom variable such as %from(domain)%
              const results = await util.copyTerms(
                customFilter,
                targetFilter,
                { msgHdr: msg, messageURI: msgUri },
                myMailAddresses
              );
              if (Array.isArray(results)) {
                namedTermsList.push(...results);
              }
            } catch (ex) {
              alert("Could not run copyTerms: " + ex.message);
            }
          }
          if (namedTermsList.length) {
            filterName = util.replaceNamedTermsInString(filterName, namedTermsList);
          }
        }
        break;

      default: // shouldn't happen => no l10n
        await util.popupAlert(`invalid template: ${template}`);
        this.promiseCreateFilter = false;
        return false;
    }

    // possible that we could not clone other array members. Let's re-initialize
    msg = buildParams.messageList[0].msgClone;
    const getParentFolderName = (targetFolder, maxCount, filterName) => {
      const folder = targetFolder?.parent;
      if (!folder || maxCount < 1 || folder.isServer) {
        return filterName;
      }
      const fName = folder.prettyName || folder.localizedName;
      const folderDelim = prefs.getStringPref("naming.folderDelimiter").trim(); // leave blank to collapse to single space.
      filterName = `${fName} ${folderDelim} ${filterName}`;
      maxCount--;
      return getParentFolderName(folder, maxCount, filterName);
    };

    // ACTIONS: target folder, add tags
    if (prefs.getBoolPref("naming.parentFolder") && folderNamesAdded > 0) {
      // count: include the name(s) already added to the filter name.
      const maxCount = prefs.getIntPref("naming.parentFolder.maxCount") - folderNamesAdded;
      filterName = getParentFolderName(buildParams?.targetFolder, maxCount, filterName);
    }
    if (prefs.getBoolPref("naming.targetAccount")) {
      const targetServer = buildParams?.targetFolder?.server;
      if (
        buildParams?.sourceFolder?.server &&
        targetServer &&
        buildParams.sourceFolder.server != targetServer
      ) {
        filterName = (
          (targetServer?.prettyName || targetServer.localizedName) +
          " " +
          prefs.getStringPref("naming.folderDelimiter").trim() +
          " " +
          filterName
        ).trim();
      }
    }
    /* New Filter Options */
    if (!isMerge) {
      let addedActions = [];
      targetFilter.filterName = filterName;
      let theAction = null;
      if (prefs.isMoveFolderAction) {
        if (
          buildParams.filterAction == nsMsgFilterAction.MoveToFolder ||
          buildParams.filterAction == nsMsgFilterAction.CopyToFolder
        ) {
          // allow adding the folder if create from menu.
          theAction = targetFilter.createAction(); // nsIMsgRuleAction
          theAction.type = buildParams.filterAction; // nsMsgFilterAction.MoveToFolder; - also support CopyToFolder!!
          theAction.targetFolderUri = buildParams.targetFolder.URI;
          addedActions.push(buildParams.filterAction);
        }
      } else if (buildParams.filterAction == nsMsgFilterAction.Custom) {
        // check if it's archiving (FiltaQuilla)
        if (buildParams.filterActionExt == "Archive") {
          if (typeof FiltaQuilla == "undefined") {
            quickFilters.Util.logDebug(
              "Archiving filter cannot be built, as FiltaQuilla is not installed or active."
            );
          } else if (FiltaQuilla.Util.prefs.getBoolPref("archiveMessage.enabled")) {
            quickFilters.Util.logDebug("Creating archiving filter...");
            theAction = targetFilter.createAction(); // nsIMsgRuleAction
            theAction.type = buildParams.filterAction; // nsMsgFilterAction.MoveToFolder; - also support CopyToFolder!!
            theAction.customId = "filtaquilla@mesquilla.com#archiveMessage";
          } else {
            quickFilters.Util.logDebug(
              "Archiving filter will not be built, because FiltaQuilla has archiving disabled."
            );
          }
          addedActions.push(buildParams.filterAction);
        }
      } else if (buildParams.filterAction == nsMsgFilterAction.Delete) {
        theAction = targetFilter.createAction(); // nsIMsgRuleAction
        theAction.type = buildParams.filterAction;
        addedActions.push(buildParams.filterAction);
      }
      if (theAction) {
        targetFilter.appendAction(theAction);
      }

      // Additional (forced) actions
      if (
        prefs.isMoveFolderAction &&
        !addedActions.find(
          (e) => e == nsMsgFilterAction.MoveToFolder || e == nsMsgFilterAction.CopyToFolder
        )
      ) {
        let action2 = targetFilter.createAction(); // nsIMsgRuleAction
        action2.type = nsMsgFilterAction.MoveToFolder; // nsMsgFilterAction.MoveToFolder; - also support CopyToFolder!!
        action2.targetFolderUri = buildParams.targetFolder.URI;
        targetFilter.appendAction(action2);
      }

      // filter type
      // https://dxr.mozilla.org/comm-central/source/comm/mailnews/base/search/content/FilterEditor.js#298
      targetFilter.filterType = nsMsgFilterType.None;

      if (
        buildParams.sourceFolder &&
        buildParams.sourceFolder.getFlag(util.FolderFlags.Newsgroup)
      ) {
        targetFilter.filterType |= nsMsgFilterType.NewsRule;
      } else {
        targetFilter.filterType |= nsMsgFilterType.InboxRule;
      }

      if (prefs.getBoolPref("newfilter.autorun")) {
        targetFilter.filterType |= nsMsgFilterType.Incoming;
      }
      if (prefs.getBoolPref("newfilter.autorun")) {
        targetFilter.filterType |= nsMsgFilterType.Manual;
      }
      if (prefs.getBoolPref("newfilter.runAfterPlugins")) {
        targetFilter.filterType |= nsMsgFilterType.PostPlugin;
      }
      if (prefs.getBoolPref("newfilter.runArchiving")) {
        targetFilter.filterType |= nsMsgFilterType.Archive;
      }
      if (prefs.getBoolPref("newfilter.runPostOutgoing")) {
        targetFilter.filterType |= nsMsgFilterType.PostOutgoing;
      }
      if (nsMsgFilterType.Periodic && prefs.getBoolPref("newfilter.runPeriodically")) {
        targetFilter.filterType |= nsMsgFilterType.Periodic;
      }
    }

    // this is set by the 'Tags' checkbox
    if (prefs.getBoolPref("actions.tags")) {
      // the following step might already be done (see "tag" template case):
      if (!msgKeyArray) {
        msgKeyArray = getTagsFromMsg(tagArray, msg);
      }

      if (msgKeyArray.length) {
        for (let i = msgKeyArray.length - 1; i >= 0; --i) {
          let tagActionValue;
          if (buildParams.filterActionExt) {
            tagActionValue = buildParams.filterActionExt;
          } else {
            for (let ta = 0; ta < tagArray.length; ta++) {
              let tagInfo = tagArray[ta];
              if (tagInfo.key === msgKeyArray[i]) {
                tagActionValue = tagInfo.key;
                break;
              }
            }
          }

          let append = true;
          // avoid duplicates
          for (let b = 0; b < util.getActionCount(targetFilter); b++) {
            let newActions = targetFilter.sortedActionList,
              ac = newActions[b].QueryInterface(Ci.nsIMsgRuleAction);

            if (ac.type == nsMsgFilterAction.AddTag && ac.strValue == tagActionValue) {
              append = false;
              break;
            }
          }

          // only add if it could be matched and not exists already
          if (append && tagActionValue) {
            let tagAction = targetFilter.createAction();
            tagAction.type = nsMsgFilterAction.AddTag;
            tagAction.strValue = tagActionValue;
            targetFilter.appendAction(tagAction);
            util.logDebugOptional("buildFilter", "Added new Action: " + tagAction);
          }
        }
      }
    }

    // "Priority" checkbox - copies priority
    const hasAction = (type, matches = () => true) => {
      for (let i = 0; i < util.getActionCount(targetFilter); i++) {
        try {
          const action = targetFilter.getActionAt(i);
          if (action.type === type && matches(action)) {
            return true;
          }
        } catch (ex) {
          // If an action cannot be inspected, avoid adding a possible duplicate.
          util.logException("Could not compare existing filter action", ex);
          return true;
        }
      }
      return false;
    };
    if (prefs.getBoolPref("actions.priority") && msg.priority > 1 &&
        !hasAction(nsMsgFilterAction.ChangePriority, action => action.priority === msg.priority)) {
      let priorityAction = targetFilter.createAction();
      priorityAction.type = nsMsgFilterAction.ChangePriority;
      priorityAction.priority = msg.priority; // nsMsgPriorityValue - 0 = not set! - 1= none
      targetFilter.appendAction(priorityAction);
    }

    // "Star" checkbox - note this will only set the star (not reset!)
    if (prefs.isStarAction && msg.isFlagged && !hasAction(nsMsgFilterAction.MarkFlagged)) {
      let starAction = targetFilter.createAction();
      starAction.type = nsMsgFilterAction.MarkFlagged;
      targetFilter.appendAction(starAction);
    }

    let warningOmitted = "";

    if (!isMerge) {
      if (excludedAddresses && excludedAddresses.length > 0) {
        warningOmitted = util.getBundleString(
          "merge.addressesOmitted",
          "Email addresses were omitted from the conditions - quickFilters avoids filtering for your own mail address:"
        );
        let list = "",
          newLine = "\n";
        for (let i = 0; i < excludedAddresses.length; i++) {
          list += newLine + excludedAddresses[i];
        }
        warningOmitted = warningOmitted + list;
      }

      // [issue 23] avoid empty filters:
      if (targetFilter.searchTerms.length == 0) {
        let txtAbort = util.getBundleString("warning.emptyFilter");
        Services.prompt.alert(window, "quickFilters", txtAbort + "\n\n" + warningOmitted);
        return;
      }

      // Add filter to the top
      util.logDebug(
        `Adding new Filter '${targetFilter.filterName}' ` +
          `for email ${buildParams.emailAddress}: ` +
          `current filter list has: ${buildParams.filtersList.filterCount} items`
      );
      // make sure the new filter is enabled!!
      targetFilter.enabled = true;
      buildParams.filtersList.insertFilterAt(0, targetFilter);
    }

    let isAccepted = true,
      showEditor = prefs.getBoolPref("showEditorAfterCreateFilter"),
      showList = prefs.getBoolPref("showListAfterCreateFilter");

    if (showEditor) {
      let args = { filter: targetFilter, filterList: buildParams.filtersList };
      if (excludedAddresses && excludedAddresses.length > 0) {
        util.slideAlert(warningOmitted, "quickFilters");
      }

      //args.filterName = targetFilter.filterName;
      // check http://mxr.mozilla.org/comm-central/source/mailnews/base/search/content/FilterEditor.js
      // => filterEditor OnLoad()
      /************************************
       ***       FILTER RULES DIALOG   ***
       ***********************************
       */
      window.openDialog(
        "chrome://messenger/content/FilterEditor.xhtml",
        "",
        "chrome, modal, resizable,centerscreen,dialog=yes",
        args
      );

      isAccepted = "refresh" in args && args.refresh; // was [Ok] clicked?
    }
    // move to alphabetical position (only new filters):
    let isAlpha = prefs.getBoolPref("newfilter.insertAlphabetical") && !isMerge;

    // If the user hits ok in the filterEditor dialog we set args.refresh=true
    // there we check this here in args to show filterList dialog.
    if (isAccepted) {
      // Ok
      if (showList) {
        quickFilters.Worker.openFilterList(
          true,
          buildParams.sourceFolder,
          targetFilter,
          null,
          isAlpha
        ); // was: isMerge ? targetFilter : null
      }

      // stop filter mode after creating first successful filter.
      if (prefs.isAbortAfterCreateFilter()) {
        await quickFilters.Worker.toggle_FilterMode(false);
      }

      // if _neither_ of the windows are displayed, show a sliding notification:
      if (!showEditor && !showList) {
        const txt = isMerge
          ? util.getBundleString(
              "notification.filterMergeUpdated",
              "Successfully updated filter '{0}'."
            )
          : util.getBundleString(
              "notification.filterCreated",
              "Successfully created new filter '{0}'"
            );
        util.slideAlert(txt.replace("{0}", targetFilter.filterName), "quickFilters");
      }

      if (!showList) {
        // MailServices.filters.applyFiltersToFolders(filterList, folders, gFilterListMsgWindow);
        // put filter in alphabetic order [Bug 26653]
        if (isAlpha) {
          buildParams.filtersList.removeFilterAt(0);
          let numFilters = buildParams.filtersList.filterCount;
          for (let idx = 0; idx < numFilters; idx++) {
            if (
              targetFilter.filterName.toLocaleLowerCase() <
              buildParams.filtersList.getFilterAt(idx).filterName.toLocaleLowerCase()
            ) {
              buildParams.filtersList.insertFilterAt(idx, targetFilter); // we still may have to force storing the list!
              break;
            }
          }
        }
        // Auto Run filter [Bug 26652]
        if (prefs.getBoolPref("runFilterAfterCreate")) {
          util.logDebug("Running new filter automatically: " + targetFilter.filterName);
          util.applyFiltersToFolder(buildParams.sourceFolder, targetFilter);
        }
      }
    } // else, let's remove the filter (Cancel case)
    else {
      // Cancel
      if (!isMerge) {
        buildParams.filtersList.removeFilterAt(0);
      }
    }
  }, // buildFilter

  // Start Thunderbird's summary rebuild without changing the displayed folder.
  rebuildFolderSummary: async function (folder) {
    const util = quickFilters.Util;
    const msgWindow = util.getMail3PaneWindow()?.msgWindow || window.msgWindow;
    try {
      if (folder.locked) {
        folder.throwAlertMsg("operationFailedFolderBusy", msgWindow);
        return false;
      }
      if (folder.supportsOffline) {
        await IOUtils.remove(folder.filePath.path, { recursive: true, ignoreAbsent: true });
      }
      const { MailServices } = ChromeUtils.importESModule("resource:///modules/MailServices.sys.mjs");
      MailServices.mfn.notifyFolderReindexTriggered(folder);
      try {
        // A stale or missing summary can throw here; still proceed with rebuilding.
        const database = folder.msgDatabase;
        if (database) {
          database.summaryValid = false;
        }
      } catch (ex) {
        util.logException(
          `rebuildFolderSummary(): could not invalidate summary for ${folder.URI}`, ex
        );
      }
      try {
        folder.closeAndBackupFolderDB("");
      } catch {
        folder.ForceDBClosed();
      }
      folder.updateFolder(msgWindow);
      const parentFolder = folder.parent;
      const folderLocation = [
        folder.server?.prettyName,
        parentFolder && !parentFolder.isServer
          ? parentFolder.prettyName || parentFolder.localizedName
          : null,
        folder.prettyName || folder.localizedName || folder.URI,
      ].filter(Boolean).join(" » ");
      util.logWithOption("createFilter", `Repair requested for ${folderLocation}`);
      return true; // Rebuild requested; updateFolder completes asynchronously.
    } catch (ex) {
      util.logException(`rebuildFolderSummary(): failed for ${folder.URI}`, ex);
      Services.prompt.alert(window, "quickFilters", util.getBundleString(
        "warning.folderRepairFailed",
        "Could not start the folder repair. Please try Properties → Repair Folder after any current folder operation has finished."
      ));
      return false;
    }
  },

  /** legacy function (used from legacy QuickFolders) **/
  // THIS INTERFACE IS FROZEN!!
  createFilterAsync: async function (
    sourceFolder,
    targetFolder,
    messageIdList,
    filterAction,
    filterActionExt,
    isSlow,
    retry
  ) {
    await this.waitForCoreReady();
    // not used anymore
    if (quickFilters.isNewAssistantMode) {
      console.warn("EARLY EXIT createFilterAsync: isNewAssistantMode is deprecated!");
      return []; // return empty array (return value is not used anyway)
    }
    let messageList = [],
      util = quickFilters.Util,
      entry;
    if (!retry) {
      retry = 1;
    }

    util.logDebug("Calling legacy createFilterAsync() Attempt = " + retry);
    // to be backwards compatible with [old versions of] QuickFolders
    // we need to re-package the messageList elements in the format  { messageId, msgHeader}
    // to do: merge these changes into QuickFolders filter implementation
    for (let i = 0; i < messageIdList.length; i++) {
      let messageId = messageIdList[i],
        messageDb,
        messageDbFolder,
        msgHeader;
      // quickMove already supplies the relevant folders. Avoid a recursive
      // account-wide Message-ID search on every attempt.
      for (const folder of new Set([targetFolder, sourceFolder])) {
        if (!folder) {
          continue;
        }
        try {
          messageDb = folder.msgDatabase;
          messageDbFolder = folder;
          msgHeader = messageDb?.getMsgHdrForMessageID(messageId);
          if (msgHeader) {
            break;
          }
        } catch (ex) {
          util.logException(
            `legacy createFilterAsync(): message lookup failed in folder ${folder.URI}`,
            ex
          );
        }
      }
      // this might take a while!
      if (!msgHeader) {
        retry++;
        if (retry <= 20) {
          // let's try for 20*250 = 5 seconds
          await new Promise((resolve) => {
            window.setTimeout(resolve, 250);
          });
          // returns a promise, can be awaited from outside to resolve inner promise
          return quickFilters.Worker.createFilterAsync(
            sourceFolder,
            targetFolder,
            messageIdList,
            filterAction,
            filterActionExt,
            isSlow,
            retry
          );
        } else {
          // Report the exhausted retries and suggest repairing the target folder.
          const fName = targetFolder?.prettyName || targetFolder?.localizedName || "unknown";
          const parentFolder = targetFolder?.parent;
          const folderLocation = [
            targetFolder?.server?.prettyName,
            parentFolder && !parentFolder.isServer
              ? parentFolder.prettyName || parentFolder.localizedName
              : null,
            fName,
          ].filter(Boolean).join(" » ");
          util.logWithOption(
            "createFilter",
            "legacy createFilterAsync()\n" +
              `I am giving up, can't get msgHeader from ${fName},\n` +
              `messageId = ${messageId}\n` +
              `messageDb folder URI = ${messageDbFolder?.URI ?? "unknown"}\n` +
              `target folder URI = ${targetFolder?.URI ?? "unknown"}\n` +
              `source folder URI = ${sourceFolder?.URI ?? "unknown"}`
          );
          const timeoutMessage = util.getBundleString(
            "warning.messageLookupTimeout",
            "quickFilters could not retrieve the necessary details to create or update a filter.\n\nThe destination folder \"{0}\" may need repair.\n\nTry to repair the folder now?\n\nWait for the repair to finish, then try creating the filter again."
          );
          const repairFolder = Services.prompt.confirm(
            window,
            "quickFilters",
            timeoutMessage.replace("{0}", () => folderLocation)
          );
          if (repairFolder && targetFolder) {
            await quickFilters.Worker.rebuildFolderSummary(targetFolder);
          }
        }
        return null;
      }
      entry = util.makeMessageListEntry(msgHeader);

      messageList.push(entry); // ### [Bug 25688] Creating Filter on IMAP fails after 7 attempts ###
    }

    if (messageList.length) {
      if (quickFilters.Preferences.isDebugOption("assistant")) {
        // eslint-disable-next-line no-debugger
        debugger;
      }
      // return await this.createFilterAsync_New(sourceFolder, targetFolder, messageList, filterAction, filterActionExt);
      return await this.startFilterAssistant({
        sourceFolder,
        targetFolder,
        messageList,
        filterAction,
        filterActionExt,
        context: "createFilterAsync (legacy)",
      });
    }
  },

  // deprecated Legacy wrapper - keep this for backward compatibility
  // this is used by QuickFolders to create filters in the new assistant mode
  createFilterAsync_New: async function (
    sourceFolder,
    targetFolder,
    messageList,
    filterAction,
    filterActionExt,
    isMsgContext = false
  ) {
    const params = {
      sourceFolder,
      targetFolder,
      messageList,
      filterAction,
      filterActionExt,
      isMsgContext,
      context: "createFilterAsync_New",
    };
    return await this.startFilterAssistant(params);
  },

  /**
   * Entry point for the new Filter Assistant logic.
   * Accepts a structured params object to allow future expansion without breaking callers.
   * @param {Object} params
   * @param {nsIMsgFolder} params.sourceFolder - Folder the messages came from.
   * @param {nsIMsgFolder} params.targetFolder - Folder the filter will act upon.
   * @param {Array} params.messageList - Array of message entries (usually from makeMessageListEntry()).
   * @param {Array} [params.apiMessageList] - optional array of API message objects
   * @param {string} params.filterAction - Primary action (move, tag, etc.).
   * @param {string} [params.filterActionExt] - Additional action metadata.
   * @param {boolean} [params.isMsgContext=false] - Whether invoked form mail context menu.
   */
  startFilterAssistant: async function (params) {
    const util = quickFilters.Util;
    await this.waitForCoreReady();
    // old params: (sourceFolder, targetFolder, messageList, filterAction, filterActionExt, isMsgContext=false)
    const Ci = Components.interfaces;
    if (this.createQuickFilterLock) {
      for (let win of Services.wm.getEnumerator(null)) {
        // if I can find the window, bring it to front.
        if (win?.browser?.documentURI?.filePath.endsWith("filterAssistant.html")) {
          util.slideAlert("A previous filter creation is already in progress.", "quickFilters");
          win.focus();
          break;
        };
      }
      return null;
    }
    switch (params.filterAction) {
      case false: // old isCopy value
        params.filterAction = Ci.nsMsgFilterAction.MoveToFolder;
        break;
      case true: // old isCopy value
        params.filterAction = Ci.nsMsgFilterAction.CopyToFolder;
        break;
      default:
        // params.filterAction = nsMsgFilterAction constant
        params.filterActionExt = params.filterActionExt || null;
        break;
    }
    try {
      const getCurrentTemplate = quickFilters.Preferences.getCurrentFilterTemplate;
      util.logDebugOptional(
        "createFilter",
        `startFilterAssistant() - [1] current template - before assistant: "${getCurrentTemplate()}"`
      );

      let filtered = await quickFilters.Worker.createQuickFilter(params);
      // remember message ids!
      util.logDebugOptional(
        "createFilter",
        `startFilterAssistant() - [2] current template after createQuickFilter(): "${getCurrentTemplate()}"`,
        filtered
      );
    } catch (ex) {
      util.logException("startFilterAssistant() failed: ", ex);
    }
  },
};


//			//// CHEAT SHEET
// 			// from comm-central/mailnews/test/resources/filterTestUtils.js
// 			let ATTRIB_MAP = {
// 				// Template : [attrib, op, field of value, otherHeader]
// 				"subject" : [Ci.nsMsgSearchAttrib.Subject, contains, "str", null],
// 				"from" : [Ci.nsMsgSearchAttrib.Sender, contains, "str", null],
// 				"date" : [Ci.nsMsgSearchAttrib.Date, Ci.nsMsgSearchOp.Is, "date", null],
// 				"size" : [Ci.nsMsgSearchAttrib.Size, Ci.nsMsgSearchOp.Is, "size", null],
// 				"message-id" : [Ci.nsMsgSearchAttrib.OtherHeader+1, contains, "str", "Message-ID"],
// 				"user-agent" : [Ci.nsMsgSearchAttrib.OtherHeader+2, contains, "str", "User-Agent"]
// 			 };
// 			 // And this maps strings to filter actions
// 			 let ACTION_MAP = {
// 				// Template : [action, auxiliary attribute field, auxiliary value]
// 				"priority" : [Ci.nsMsgFilterAction.ChangePriority, "priority", 6],
// 				"delete" : [Ci.nsMsgFilterAction.Delete],
// 				"read" : [Ci.nsMsgFilterAction.MarkRead],
// 				"unread" : [Ci.nsMsgFilterAction.MarkUnread],
// 				"kill" : [Ci.nsMsgFilterAction.KillThread],
// 				"watch" : [Ci.nsMsgFilterAction.WatchThread],
// 				"flag" : [Ci.nsMsgFilterAction.MarkFlagged],
// 				"stop": [Ci.nsMsgFilterAction.StopExecution],
// 				"tag" : [Ci.nsMsgFilterAction.AddTag, "strValue", "tag"]
// 				"move" : [Ci.nsMsgFilterAction.MoveToFolder, "folder"]
// 			 };
