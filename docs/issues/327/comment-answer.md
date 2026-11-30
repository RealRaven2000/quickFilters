Sorry, I still have a little problem with the terminology:

> the _template_ ... is still empty. ... The selection still works

Do you mean the Email Preview below the list of filter templates? The list of templates is where you choose the method for creating the filter; the Email Preview is where the selected message's details should appear.

<img width="970" height="766" alt="image" src="https://github.com/user-attachments/assets/73dfc613-8fe1-4305-81c6-b287ab0ecaff" />

If so, I understand the steps as: you select a message in folder X, then drag it from the thread pane onto folder Y in the folder tree. Folder Y may be in the same account or another account. Is folder X a non-Inbox folder when the preview stays empty? I usually start from the Inbox, which may explain why I have not reproduced this yet.

Could you capture the console output while reproducing the empty preview and share it here? Open the Error Console with Ctrl+Shift+J and configure it as shown here:

<img width="1151" height="382" alt="image" src="https://github.com/user-attachments/assets/cd4fed41-3403-40cc-8248-546108308096" />

IIRC, we looked at this together in a Zoom session many months ago, and we could reproduce it only on your system. Could you please reproduce it once more and send me the Error Console output?

- Use the configuration shown above.
- Clear the console before moving the message.
- As soon as the assistant opens with the Email Preview empty, click in the Error Console, right-click, and select “Copy all Messages.”

We can enable specific quickFilters debug options later if the standard console output doesn’t show enough detail.
