I reproduced the sorting failure on Thunderbird 163.0b2. Thunderbird 162 removed the global `gFilterListMsgWindow`, which quickFilters was so far using when sorting filters.

I fixed this in **quickFilters 6.16.2pre3** and confirmed on Thunderbird 163.0b2 that the selected filters now sort alphabetically:

[quickFilters-6.16.2pre3.zip](https://github.com/user-attachments/files/36241269/quickFilters-6.16.2pre3.zip)

Could you try this build on Thunderbird 162 and let me know whether sorting works for you? In the Message Filters window, highlight at least two filters and click **Sort**. You can use **Ctrl+A** to select all filters or highlight just the ones you want to sort.

---

To install version above download zip file and drag the file into Thunderbird Add-ons Manager (do not extract contents, it won't install like that)
