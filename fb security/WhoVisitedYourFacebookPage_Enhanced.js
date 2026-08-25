/**
 * Facebook Profile Visitor Checker - Enhanced Version
 * 
 * This version includes a visual UI panel inspired by the extension files.
 * It displays results in a formatted table with profile pictures and names.
 * 
 * IMPORTANT: Facebook does not officially provide a way to see who viewed your profile.
 * This script attempts to extract data from the page source, but may not work due to
 * Facebook's security measures and frequent changes to their page structure.
 * 
 * HOW TO USE:
 * 1. Open your Facebook profile page in your browser
 * 2. Open the browser's Developer Console (F12 or Right-click > Inspect > Console)
 * 3. Copy and paste this entire script into the console
 * 4. Press Enter to run it
 * 5. A visual panel will appear on the page with results
 */

(function() {
    'use strict';
    
    console.log('Starting Facebook Profile Visitor Checker (Enhanced)...');
    
    // Visitor data storage
    var visitors = [];
    var processed = 0;
    var errors = 0;
    
    // Inject CSS styles
    function injectStyles() {
        var style = document.createElement('style');
        style.textContent = `
            #FB_PV_BAR {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                z-index: 999999;
                background: white;
                border: 2px solid #1d4088;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                max-height: 80vh;
                overflow-y: auto;
                font-family: Arial, sans-serif;
            }
            .fb_visitor_panel {
                background: linear-gradient(to bottom, #f0f0f0, #e0e0e0);
                width: 978px;
                min-height: 200px;
                border: 1px solid #1d4088;
            }
            .fb_visitor_header {
                background: linear-gradient(to bottom, #4a90e2, #357abd);
                width: 978px;
                height: 30px;
                color: #000000;
                text-shadow: 1px 1px #ffdb9a;
                text-align: left;
                vertical-align: middle;
                display: table-cell;
                padding: 5px;
                position: relative;
            }
            .fb_visitor_title {
                padding-left: 3%;
                color: #00FF00;
                text-shadow: 1px 1px #ffdb9a;
                font-weight: bold;
            }
            .fb_visitor_refresh {
                position: absolute;
                right: 68px;
                color: #FFFFFF;
                text-shadow: 1px 1px #ffdb9a;
                cursor: pointer;
            }
            .fb_visitor_close {
                position: absolute;
                right: 20px;
                color: #C0C0C0;
                text-shadow: 1px 1px #ffdb9a;
                cursor: pointer;
            }
            .fb_visitor_table {
                margin: 20px auto;
                border-collapse: collapse;
                width: 95%;
            }
            .fb_visitor_table th {
                font-size: 18px;
                color: #C0C0C0;
                text-shadow: 1px 1px #ffdb9a;
                padding: 10px;
                border-bottom: 2px solid #1d4088;
            }
            .fb_visitor_table td {
                padding: 10px;
                text-align: center;
            }
            .fb_visitor_number {
                font-size: 25px;
                font-weight: bold;
                color: #180000;
                text-shadow: 1px 1px #ffdb9a;
            }
            .fb_visitor_pic {
                border: 1px solid #000000;
                box-shadow: 3px 3px 4px #000000;
                border-radius: 3px;
            }
            .fb_visitor_name {
                color: #4E2B18;
                text-decoration: none;
                font-size: 12px;
                font-weight: bold;
            }
            .fb_visitor_name:hover {
                text-decoration: underline;
            }
            .fb_visitor_date {
                color: #585858;
                text-shadow: 1px 1px #C0C0C0;
                font-size: 18px;
            }
            .fb_visitor_loading {
                text-align: center;
                padding: 40px;
                color: #3f1407;
                text-shadow: 1px 1px #ffdb9a;
                font-size: 16px;
            }
            .fb_visitor_error {
                text-align: center;
                padding: 40px;
                color: #3f1407;
                text-shadow: 1px 1px #ffdb9a;
                font-size: 16px;
            }
            .fb_visitor_no_results {
                text-align: center;
                padding: 40px;
                color: #3f1407;
                text-shadow: 1px 1px #ffdb9a;
                font-size: 16px;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Create the UI panel
    function createPanel() {
        // Remove existing panel if any
        var existing = document.getElementById('FB_PV_BAR');
        if (existing) {
            existing.remove();
        }
        
        // Create container
        var panel = document.createElement('div');
        panel.id = 'FB_PV_BAR';
        panel.style.display = 'block';
        
        // Create panel content
        var panelContent = document.createElement('div');
        panelContent.className = 'fb_visitor_panel';
        
        // Create header
        var header = document.createElement('div');
        header.className = 'fb_visitor_header';
        
        var title = document.createElement('span');
        title.className = 'fb_visitor_title';
        title.textContent = 'Facebook Profile Visitor Checker';
        header.appendChild(title);
        
        var refresh = document.createElement('span');
        refresh.className = 'fb_visitor_refresh';
        refresh.textContent = 'Refresh';
        refresh.onclick = function() { location.reload(); };
        header.appendChild(refresh);
        
        var close = document.createElement('span');
        close.className = 'fb_visitor_close';
        close.textContent = 'Close';
        close.onclick = function() { panel.style.display = 'none'; };
        header.appendChild(close);
        
        panelContent.appendChild(header);
        
        // Create loading message
        var loading = document.createElement('div');
        loading.className = 'fb_visitor_loading';
        loading.id = 'FB_PV_LOADING';
        loading.innerHTML = 'Searching for visitor data...<br><small>This may take a while...</small>';
        panelContent.appendChild(loading);
        
        panel.appendChild(panelContent);
        document.body.appendChild(panel);
        
        return panel;
    }
    
    // Display results in a table
    function displayResults() {
        var loading = document.getElementById('FB_PV_LOADING');
        if (!loading) return;
        
        loading.innerHTML = '';
        
        if (visitors.length === 0) {
            var noResults = document.createElement('div');
            noResults.className = 'fb_visitor_no_results';
            noResults.innerHTML = 'No visitors found in the page source.<br><small>Facebook may not store visitor data in the HTML, or the page structure has changed.</small>';
            loading.parentNode.replaceChild(noResults, loading);
            return;
        }
        
        // Create table
        var table = document.createElement('table');
        table.className = 'fb_visitor_table';
        
        // Create header row
        var headerRow = document.createElement('tr');
        ['#', 'Photo', 'Visitor', 'Profile ID'].forEach(function(heading) {
            var th = document.createElement('th');
            th.textContent = heading;
            headerRow.appendChild(th);
        });
        table.appendChild(headerRow);
        
        // Create data rows
        visitors.forEach(function(visitor, index) {
            var row = document.createElement('tr');
            
            // Number
            var numCell = document.createElement('td');
            var numSpan = document.createElement('span');
            numSpan.className = 'fb_visitor_number';
            numSpan.textContent = index + 1;
            numCell.appendChild(numSpan);
            row.appendChild(numCell);
            
            // Profile picture
            var picCell = document.createElement('td');
            if (visitor.picture) {
                var picLink = document.createElement('a');
                picLink.href = 'https://www.facebook.com/profile.php?id=' + visitor.id;
                picLink.target = '_blank';
                var picImg = document.createElement('img');
                picImg.src = visitor.picture;
                picImg.className = 'fb_visitor_pic';
                picImg.style.width = '50px';
                picImg.style.height = '50px';
                picImg.alt = visitor.name || 'Profile';
                picLink.appendChild(picImg);
                picCell.appendChild(picLink);
            } else {
                picCell.textContent = 'N/A';
            }
            row.appendChild(picCell);
            
            // Name
            var nameCell = document.createElement('td');
            if (visitor.name) {
                var nameLink = document.createElement('a');
                nameLink.href = 'https://www.facebook.com/profile.php?id=' + visitor.id;
                nameLink.target = '_blank';
                nameLink.className = 'fb_visitor_name';
                nameLink.textContent = visitor.name;
                nameCell.appendChild(nameLink);
            } else {
                nameCell.textContent = 'Unknown';
            }
            row.appendChild(nameCell);
            
            // Profile ID
            var idCell = document.createElement('td');
            var idLink = document.createElement('a');
            idLink.href = 'https://www.facebook.com/profile.php?id=' + visitor.id;
            idLink.target = '_blank';
            idLink.textContent = visitor.id;
            idLink.style.color = '#4E2B18';
            idLink.style.textDecoration = 'none';
            idLink.style.fontSize = '12px';
            idCell.appendChild(idLink);
            row.appendChild(idCell);
            
            table.appendChild(row);
        });
        
        loading.parentNode.replaceChild(table, loading);
        
        // Add summary
        var summary = document.createElement('div');
        summary.style.textAlign = 'center';
        summary.style.padding = '10px';
        summary.style.color = '#3f1407';
        summary.style.fontSize = '14px';
        summary.innerHTML = '<strong>Total visitors found: ' + visitors.length + '</strong>';
        table.parentNode.appendChild(summary);
    }
    
    // Extract profile information
    function extractProfileInfo(profileId, callback) {
        var url = 'https://www.facebook.com/' + profileId + '/about/';
        
        var xhttp = new XMLHttpRequest();
        xhttp.onreadystatechange = function() {
            if (this.readyState === 4) {
                var visitor = {
                    id: profileId,
                    name: null,
                    picture: null
                };
                
                if (this.status === 200) {
                    try {
                        var str = this.responseText.toString();
                        
                        // Try to extract name
                        var nameIndex = str.indexOf(":\"Person\",\"name\":");
                        if (nameIndex !== -1) {
                            nameIndex = nameIndex + 18;
                            var nameStr = str.substring(nameIndex);
                            var nameEnd = nameStr.indexOf("\"");
                            visitor.name = nameStr.substring(0, nameEnd);
                        }
                        
                        // Try to extract profile picture
                        var picPatterns = [
                            /"profile_picture":\{"uri":"([^"]+)"/,
                            /"profilePic":\{"uri":"([^"]+)"/,
                            /"image":\{"uri":"([^"]+)"/,
                            /profilePic.*?uri.*?"([^"]+)"/i
                        ];
                        
                        for (var i = 0; i < picPatterns.length; i++) {
                            var match = str.match(picPatterns[i]);
                            if (match && match[1]) {
                                visitor.picture = match[1].replace(/\\\//g, '/');
                                break;
                            }
                        }
                    } catch (e) {
                        console.error('Error parsing profile ' + profileId + ': ' + e.message);
                    }
                }
                
                callback(visitor);
            }
        };
        
        xhttp.onerror = function() {
            callback({ id: profileId, name: null, picture: null });
        };
        
        xhttp.open("GET", url, true);
        xhttp.send();
    }
    
    // Get page source and extract visitor list
    var pageSource = document.getElementsByTagName('html')[0].innerHTML.toString();
    var ind1 = pageSource.indexOf("list:[\"");
    
    if (ind1 === -1) {
        // Try alternative patterns
        console.log('Primary pattern not found, trying alternatives...');
        
        // Extract numeric profile IDs from the page
        var numericIdPattern = /"id":"([0-9]{10,})"/g;
        var profileIds = new Set();
        var match;
        
        while ((match = numericIdPattern.exec(pageSource)) !== null) {
            var id = match[1];
            // Filter out your own ID and common Facebook IDs
            if (id.length >= 10 && id !== '61581620580113') {
                profileIds.add(id);
            }
        }
        
        if (profileIds.size === 0) {
            injectStyles();
            var panel = createPanel();
            var loading = document.getElementById('FB_PV_LOADING');
            loading.className = 'fb_visitor_error';
            loading.innerHTML = 'Could not find visitor list in page source.<br><small>Facebook may have changed their page structure or visitor data is not available.</small>';
            return;
        }
        
        var list = Array.from(profileIds).slice(0, 20); // Limit to first 20
        console.log('Found ' + list.length + ' potential profile ID(s)');
        
        // Initialize UI
        injectStyles();
        var panel = createPanel();
        
        // Process profiles
        var index = 0;
        function processNext() {
            if (index >= list.length) {
                displayResults();
                return;
            }
            
            var profileId = list[index];
            index++;
            
            extractProfileInfo(profileId, function(visitor) {
                if (visitor.name || visitor.id) {
                    visitors.push(visitor);
                    console.log('Found: ' + (visitor.name || visitor.id));
                }
                
                // Update loading message
                var loading = document.getElementById('FB_PV_LOADING');
                if (loading) {
                    loading.innerHTML = 'Processing profiles...<br><small>Found ' + visitors.length + ' visitor(s) so far...</small>';
                }
                
                // Add delay to avoid rate limiting
                setTimeout(processNext, 1500);
            });
        }
        
        processNext();
        return;
    }
    
    // Original pattern found
    ind1 = ind1 + 7;
    var q = pageSource.substring(ind1);
    var ind2 = q.indexOf("]");
    
    if (ind2 === -1) {
        console.error('Could not parse visitor list properly.');
        return;
    }
    
    var list1 = q.substring(0, ind2);
    list1 = list1.split("\",\"");
    
    var list = list1.map(function(x) {
        x = x.replace(/^"/, '').replace(/"$/, '');
        return x;
    }).filter(function(x) {
        return x.length > 0 && !x.match(/^(data|friends|reel|marketplace|groups|photo|stories)$/);
    });
    
    if (list.length === 0) {
        console.log('No visitors found in the list.');
        return;
    }
    
    console.log('Found ' + list.length + ' potential visitor(s)');
    
    // Initialize UI
    injectStyles();
    var panel = createPanel();
    
    // Process profiles
    var index = 0;
    function processNext() {
        if (index >= list.length) {
            displayResults();
            return;
        }
        
        var profileId = list[index];
        index++;
        
        extractProfileInfo(profileId, function(visitor) {
            if (visitor.name || visitor.id) {
                visitors.push(visitor);
                console.log('Found: ' + (visitor.name || visitor.id));
            }
            
            // Update loading message
            var loading = document.getElementById('FB_PV_LOADING');
            if (loading) {
                loading.innerHTML = 'Processing profiles...<br><small>Found ' + visitors.length + ' visitor(s) so far...</small>';
            }
            
            // Add delay to avoid rate limiting
            setTimeout(processNext, 1500);
        });
    }
    
    processNext();
    
})();
