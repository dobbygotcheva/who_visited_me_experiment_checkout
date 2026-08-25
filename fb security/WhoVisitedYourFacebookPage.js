/**
 * Facebook Profile Visitor Checker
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
 * 5. Check the console for results
 */

(function() {
    'use strict';
    
    console.log('Starting Facebook Profile Visitor Checker...');
    
    // Get page source
    var pageSource = document.getElementsByTagName('html')[0].innerHTML.toString();
    
    // Try to find the list of profile IDs
    var ind1 = pageSource.indexOf("list:[\"");
    
    if (ind1 === -1) {
        console.error('Could not find visitor list in page source. Facebook may have changed their page structure.');
        console.log('Trying alternative search patterns...');
        
        // Try alternative patterns
        var patterns = [
            /list:\["([^"]+)"/g,
            /"profile_ids":\["([^"]+)"/g,
            /visitors:\["([^"]+)"/g
        ];
        
        var found = false;
        for (var p = 0; p < patterns.length; p++) {
            var match = patterns[p].exec(pageSource);
            if (match) {
                console.log('Found alternative pattern match');
                found = true;
                break;
            }
        }
        
        if (!found) {
            console.error('No visitor data found. This feature may not be available.');
            return;
        }
    }
    
    ind1 = ind1 + 7;
    var q = pageSource.substring(ind1);
    var ind2 = q.indexOf("]");
    
    if (ind2 === -1) {
        console.error('Could not parse visitor list properly.');
        return;
    }
    
    var list1 = q.substring(0, ind2);
    list1 = list1.split("\",\"");
    
    // Clean up the list items
    var list = list1.map(function(x) {
        // Remove quotes and clean up
        x = x.replace(/^"/, '').replace(/"$/, '');
        return x;
    }).filter(function(x) {
        return x.length > 0;
    });
    
    if (list.length === 0) {
        console.log('No visitors found in the list.');
        return;
    }
    
    console.log('Found ' + list.length + ' potential visitor(s)');
    
    var names = [];
    var processed = 0;
    var errors = 0;
    
    // Function to process next profile
    function processNextProfile() {
        if (list.length === 0) {
            console.log('\n=== RESULTS ===');
            console.log('Total visitors found: ' + names.length);
            if (names.length > 0) {
                console.log('\nVisitor names:');
                names.forEach(function(name, index) {
                    console.log((index + 1) + '. ' + name);
                });
            }
            return;
        }
        
        var profileId = list.shift();
        var url = 'https://www.facebook.com/' + profileId + '/about/';
        
        var xhttp = new XMLHttpRequest();
        xhttp.onreadystatechange = function() {
            if (this.readyState === 4) {
                if (this.status === 200) {
                    try {
                        var str = this.responseText.toString();
                        var index = str.indexOf(":\"Person\",\"name\":");
                        
                        if (index !== -1) {
                            index = index + 18;
                            str = str.substring(index);
                            var lastIndex = str.indexOf("\"");
                            var name = str.substring(0, lastIndex);
                            
                            if (name && name.length > 0) {
                                console.log('Found: ' + name);
                                names.push(name);
                            }
                        } else {
                            console.log('Could not extract name for profile: ' + profileId);
                            errors++;
                        }
                    } catch (e) {
                        console.error('Error processing profile ' + profileId + ': ' + e.message);
                        errors++;
                    }
                } else {
                    console.warn('Failed to fetch profile ' + profileId + ' (Status: ' + this.status + ')');
                    errors++;
                }
                
                processed++;
                
                // Add delay to avoid rate limiting
                setTimeout(processNextProfile, 1000);
            }
        };
        
        xhttp.onerror = function() {
            console.error('Network error fetching profile: ' + profileId);
            errors++;
            processed++;
            setTimeout(processNextProfile, 1000);
        };
        
        xhttp.open("GET", url, true);
        xhttp.send();
    }
    
    // Start processing
    console.log('Processing profiles (this may take a while)...\n');
    processNextProfile();
    
})();
