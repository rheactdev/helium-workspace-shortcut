chrome.commands.onCommand.addListener(async (command) => {
  // Shortcut 1: Sweep loose tabs into a new collapsed group (IGNORING PINNED)
  if (command === "group_and_collapse") {
    const tabs = await chrome.tabs.query({ 
      currentWindow: true, 
      groupId: chrome.tabGroups.TAB_GROUP_ID_NONE,
      pinned: false 
    });
    
    const tabIds = tabs.map(t => t.id);
    
    if (tabIds.length > 0) {
      const groupId = await chrome.tabs.group({ tabIds });
      await chrome.tabGroups.update(groupId, { 
        title: "Workspace", 
        collapsed: true 
      });
    }
  }

  // Shortcut 2: Toggle the group of the currently active tab
  if (command === "toggle_active_group") {
    const [activeTab] = await chrome.tabs.query({ 
      active: true, 
      currentWindow: true 
    });

    if (activeTab && activeTab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
      const group = await chrome.tabGroups.get(activeTab.groupId);
      await chrome.tabGroups.update(activeTab.groupId, { 
        collapsed: !group.collapsed 
      });
    }
  }

  // Shortcut 3: Nuke (close) all tabs currently inside any group
  if (command === "delete_all_groups") {
    // Get all tabs in the window
    const allTabs = await chrome.tabs.query({ currentWindow: true });
    
    // Filter to find only the ones that belong to a group
    const tabIdsToClose = allTabs
      .filter(t => t.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE)
      .map(t => t.id);

    // Close them all
    if (tabIdsToClose.length > 0) {
      await chrome.tabs.remove(tabIdsToClose);
    }
  }
});