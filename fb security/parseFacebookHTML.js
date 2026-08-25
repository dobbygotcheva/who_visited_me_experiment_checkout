/**
 * Facebook HTML Parser - Extract Visitor Information
 * 
 * This script parses a saved Facebook HTML file to extract potential visitor information.
 * 
 * Usage: node parseFacebookHTML.js
 */

const fs = require('fs');
const path = require('path');

console.log('Facebook HTML Parser - Starting...\n');

// Read the HTML file
const htmlFilePath = path.join(__dirname, 'Facebook.html');

if (!fs.existsSync(htmlFilePath)) {
    console.error('Error: Facebook.html file not found!');
    console.log('Please make sure Facebook.html is in the same directory as this script.');
    process.exit(1);
}

console.log('Reading HTML file...');
const htmlContent = fs.readFileSync(htmlFilePath, 'utf8');

console.log('File size: ' + (htmlContent.length / 1024 / 1024).toFixed(2) + ' MB\n');

// Try multiple patterns to find visitor data
const patterns = [
    {
        name: 'list:[" pattern (original script pattern)',
        regex: /list:\["([^"]+)"(?:,"([^"]+)")*\]/g
    },
    {
        name: 'list:[" with escaped quotes',
        regex: /list:\\?\[\\?"([^"\\]+)\\?"(?:,\\?"([^"\\]+)\\?")*\\?\]/g
    },
    {
        name: 'list:[" with any whitespace',
        regex: /list\s*:\s*\[\s*"([^"]+)"(?:\s*,\s*"([^"]+)")*\s*\]/g
    },
    {
        name: 'profile_ids pattern',
        regex: /"profile_ids":\["([^"]+)"(?:,"([^"]+)")*\]/g
    },
    {
        name: 'visitors pattern',
        regex: /"visitors":\["([^"]+)"(?:,"([^"]+)")*\]/g
    },
    {
        name: 'user_ids pattern',
        regex: /"user_ids":\["([^"]+)"(?:,"([^"]+)")*\]/g
    },
    {
        name: 'numeric profile IDs array',
        regex: /\["([0-9]{10,})"(?:,"([0-9]{10,})")*\]/g
    },
    {
        name: 'actor IDs in JSON',
        regex: /"actor":\{"__typename":"User","id":"([0-9]+)"[^}]*"name":"([^"]+)"/g
    },
    {
        name: 'profile URLs',
        regex: /facebook\.com\/([a-zA-Z0-9.]+)(?:\/|"|'|>)/g
    }
];

let foundData = [];
let uniqueProfiles = new Set();
let uniqueNames = new Set();

console.log('Searching for visitor data patterns...\n');

// Search for each pattern
patterns.forEach((pattern, index) => {
    console.log(`Trying pattern ${index + 1}: ${pattern.name}...`);
    const matches = [...htmlContent.matchAll(pattern.regex)];
    
    if (matches.length > 0) {
        console.log(`  ✓ Found ${matches.length} match(es)`);
        
        matches.forEach((match, i) => {
            if (i < 10) { // Show first 10 matches
                const data = {
                    pattern: pattern.name,
                    match: match[0].substring(0, 100) + (match[0].length > 100 ? '...' : ''),
                    groups: match.slice(1).filter(g => g)
                };
                foundData.push(data);
                
                // Extract profile IDs/usernames
                match.slice(1).forEach(group => {
                    if (group && group.length > 0) {
                        uniqueProfiles.add(group);
                    }
                });
            }
        });
    } else {
        console.log(`  ✗ No matches found`);
    }
});

// Search for the specific pattern the original script looks for
console.log('\nSearching for original script pattern (list:[")...');
const originalPattern = /list:\["/;
if (originalPattern.test(htmlContent)) {
    console.log('  ✓ Found "list:[" pattern! Extracting data...');
    
    // Try to extract using the original script's logic
    const ind1 = htmlContent.indexOf("list:[\"");
    if (ind1 !== -1) {
        let startPos = ind1 + 7;
        let remaining = htmlContent.substring(startPos);
        let endPos = remaining.indexOf("]");
        
        if (endPos !== -1) {
            let listStr = remaining.substring(0, endPos);
            let items = listStr.split("\",\"");
            
            console.log(`  ✓ Extracted ${items.length} item(s) from list`);
            items.forEach((item, i) => {
                item = item.replace(/^"/, '').replace(/"$/, '').trim();
                if (item.length > 0 && !item.match(/^(data|friends|reel|marketplace|groups|photo|stories)$/)) {
                    uniqueProfiles.add(item);
                    console.log(`    ${i + 1}. ${item}`);
                }
            });
        }
    }
} else {
    console.log('  ✗ Original "list:[" pattern not found');
    console.log('  This may mean:');
    console.log('    - The HTML was saved from the wrong page');
    console.log('    - Facebook has changed their page structure');
    console.log('    - Visitor data is not available in this page');
}

// Try to extract names from JSON data
console.log('\nSearching for user names in JSON data...');
const namePattern = /"name":"([^"]+)"[^}]*"id":"([0-9]+)"/g;
const nameMatches = [...htmlContent.matchAll(namePattern)];

if (nameMatches.length > 0) {
    console.log(`  ✓ Found ${nameMatches.length} potential name(s)`);
    
    nameMatches.forEach((match, i) => {
        if (i < 50) { // Limit to first 50
            uniqueNames.add({
                name: match[1],
                id: match[2]
            });
        }
    });
}

// Try to find specific visitor-related JSON structures
console.log('\nSearching for visitor-related JSON structures...');
const visitorJsonPattern = /"visitor"[^}]*"name":"([^"]+)"[^}]*"id":"([0-9]+)"/gi;
const visitorMatches = [...htmlContent.matchAll(visitorJsonPattern)];

if (visitorMatches.length > 0) {
    console.log(`  ✓ Found ${visitorMatches.length} visitor match(es)`);
    visitorMatches.forEach(match => {
        uniqueNames.add({
            name: match[1],
            id: match[2],
            type: 'visitor'
        });
    });
}

// Display results
console.log('\n' + '='.repeat(60));
console.log('RESULTS');
console.log('='.repeat(60));

console.log(`\nUnique Profile IDs/Usernames found: ${uniqueProfiles.size}`);
if (uniqueProfiles.size > 0) {
    console.log('\nProfile IDs/Usernames:');
    Array.from(uniqueProfiles).slice(0, 20).forEach((profile, i) => {
        console.log(`  ${i + 1}. ${profile}`);
    });
    if (uniqueProfiles.size > 20) {
        console.log(`  ... and ${uniqueProfiles.size - 20} more`);
    }
}

console.log(`\nUnique Names found: ${uniqueNames.size}`);
if (uniqueNames.size > 0) {
    console.log('\nNames with IDs:');
    Array.from(uniqueNames).slice(0, 30).forEach((item, i) => {
        const type = item.type ? ` [${item.type}]` : '';
        console.log(`  ${i + 1}. ${item.name} (ID: ${item.id})${type}`);
    });
    if (uniqueNames.size > 30) {
        console.log(`  ... and ${uniqueNames.size - 30} more`);
    }
}

// Save results to a file
const results = {
    timestamp: new Date().toISOString(),
    uniqueProfiles: Array.from(uniqueProfiles),
    uniqueNames: Array.from(uniqueNames),
    patternMatches: foundData.slice(0, 50) // Limit saved matches
};

const resultsFile = path.join(__dirname, 'extracted_data.json');
fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2));
console.log(`\n✓ Results saved to: ${resultsFile}`);

console.log('\n' + '='.repeat(60));
console.log('Analysis complete!');
console.log('='.repeat(60));

// Additional analysis: Look for specific visitor tracking data
console.log('\nPerforming additional analysis...');
const additionalPatterns = [
    /"viewer"[^}]*"profile_visitors"/gi,
    /"profile_views"/gi,
    /"who_viewed_profile"/gi,
    /"recent_visitors"/gi
];

let foundVisitorFeatures = false;
additionalPatterns.forEach(pattern => {
    if (pattern.test(htmlContent)) {
        console.log(`  ✓ Found potential visitor tracking feature: ${pattern.source}`);
        foundVisitorFeatures = true;
    }
});

if (!foundVisitorFeatures) {
    console.log('  ⚠ No explicit visitor tracking features found in the HTML.');
    console.log('  This may indicate that Facebook does not store visitor data in the page source.');
}

console.log('\nNote: Facebook does not officially provide visitor tracking.');
console.log('The data extracted above may include general user data, not specifically visitors.');
