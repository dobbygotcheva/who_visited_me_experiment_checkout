/**
 * Facebook HTML Parser - Enhanced Version
 * 
 * This enhanced version includes better data extraction and formatted output
 * inspired by the extension's data structure.
 * 
 * Usage: node parseFacebookHTML_Enhanced.js
 */

const fs = require('fs');
const path = require('path');

console.log('Facebook HTML Parser (Enhanced) - Starting...\n');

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

// Visitor data structure (inspired by extension's XML structure)
let visitors = [];
let uniqueProfileIds = new Set();
let profileData = new Map(); // Map of profile ID to data

// Try to find the original pattern first
console.log('Searching for visitor data patterns...\n');

// Pattern 1: Original list:[" pattern
const originalPattern = /list:\["([^"]+)"(?:,"([^"]+)")*\]/;
let originalMatch = htmlContent.match(originalPattern);

if (originalMatch) {
    console.log('✓ Found original "list:[" pattern');
    const ind1 = htmlContent.indexOf("list:[\"");
    if (ind1 !== -1) {
        let startPos = ind1 + 7;
        let remaining = htmlContent.substring(startPos);
        let endPos = remaining.indexOf("]");
        
        if (endPos !== -1) {
            let listStr = remaining.substring(0, endPos);
            let items = listStr.split("\",\"");
            
            items.forEach(item => {
                item = item.replace(/^"/, '').replace(/"$/, '').trim();
                if (item.length > 0 && !item.match(/^(data|friends|reel|marketplace|groups|photo|stories)$/)) {
                    uniqueProfileIds.add(item);
                }
            });
            
            console.log(`  Extracted ${uniqueProfileIds.size} profile ID(s) from list`);
        }
    }
}

// Pattern 2: Extract numeric profile IDs from JSON structures
console.log('\nExtracting profile IDs from JSON data...');
const numericIdPattern = /"id":"([0-9]{10,})"/g;
let match;
let idCount = 0;

while ((match = numericIdPattern.exec(htmlContent)) !== null) {
    const id = match[1];
    // Filter out your own ID (you can modify this)
    if (id.length >= 10 && id !== '61581620580113') {
        uniqueProfileIds.add(id);
        idCount++;
    }
}

if (idCount > 0) {
    console.log(`  ✓ Found ${idCount} additional numeric profile ID(s)`);
}

// Pattern 3: Extract names with IDs
console.log('\nExtracting user names and IDs...');
const nameIdPattern = /"name":"([^"]+)"[^}]*"id":"([0-9]+)"/g;
let nameMatches = [...htmlContent.matchAll(nameIdPattern)];

if (nameMatches.length > 0) {
    console.log(`  ✓ Found ${nameMatches.length} name-ID pair(s)`);
    
    nameMatches.forEach(match => {
        const name = match[1];
        const id = match[2];
        
        if (!profileData.has(id)) {
            profileData.set(id, {
                id: id,
                name: name,
                picture: null
            });
        } else {
            profileData.get(id).name = name;
        }
    });
}

// Pattern 4: Extract profile pictures
console.log('\nExtracting profile picture URLs...');
const picPatterns = [
    /"profile_picture":\{"uri":"([^"]+)"/g,
    /"profilePic":\{"uri":"([^"]+)"/g,
    /"image":\{"uri":"([^"]+)"[^}]*"id":"([0-9]+)"/g
];

picPatterns.forEach((pattern, index) => {
    const matches = [...htmlContent.matchAll(pattern)];
    if (matches.length > 0) {
        matches.forEach(match => {
            const picUrl = match[1].replace(/\\\//g, '/');
            const id = match[2] || (match[0].match(/"id":"([0-9]+)"/) ? match[0].match(/"id":"([0-9]+)"/)[1] : null);
            
            if (id) {
                if (!profileData.has(id)) {
                    profileData.set(id, { id: id, name: null, picture: picUrl });
                } else {
                    profileData.get(id).picture = picUrl;
                }
            }
        });
    }
});

// Combine profile IDs with extracted data
console.log('\nCombining extracted data...');
uniqueProfileIds.forEach(id => {
    if (!profileData.has(id)) {
        profileData.set(id, { id: id, name: null, picture: null });
    }
});

// Convert to visitor array (inspired by extension's XML structure)
profileData.forEach((data, id) => {
    visitors.push({
        ident: id,
        name: data.name || 'Unknown',
        picurl: data.picture || null,
        id: id
    });
});

// Sort by ID (you could sort by other criteria)
visitors.sort((a, b) => a.id.localeCompare(b.id));

// Display results
console.log('\n' + '='.repeat(60));
console.log('RESULTS');
console.log('='.repeat(60));

console.log(`\nTotal unique profile IDs found: ${uniqueProfileIds.size}`);
console.log(`Total visitors with data: ${visitors.length}`);

if (visitors.length > 0) {
    console.log('\nVisitor Details:');
    console.log('-'.repeat(60));
    
    visitors.slice(0, 20).forEach((visitor, index) => {
        console.log(`\n${index + 1}. Visitor #${index + 1}`);
        console.log(`   ID: ${visitor.ident}`);
        console.log(`   Name: ${visitor.name}`);
        if (visitor.picurl) {
            console.log(`   Picture: ${visitor.picurl.substring(0, 80)}...`);
        } else {
            console.log(`   Picture: Not found`);
        }
    });
    
    if (visitors.length > 20) {
        console.log(`\n... and ${visitors.length - 20} more visitor(s)`);
    }
} else {
    console.log('\n⚠ No visitor data could be extracted.');
    console.log('This may mean:');
    console.log('  - Facebook doesn\'t store visitor data in the HTML');
    console.log('  - The page structure has changed');
    console.log('  - Visitor tracking is not available');
}

// Save results in extension-like format
const results = {
    timestamp: new Date().toISOString(),
    status: visitors.length > 0 ? 3 : 1, // 3 = OK, 1 = no data
    substatus: visitors.length > 0 ? 4 : 1, // 4 = has visitors, 1 = no visits
    numberrows: visitors.length,
    visitors: visitors.map((v, i) => ({
        [`ident${i + 1}`]: v.ident,
        [`name${i + 1}`]: v.name,
        [`picurl${i + 1}`]: v.picurl || '',
        [`correctdate${i + 1}`]: new Date().toLocaleDateString(),
        [`correcttime${i + 1}`]: new Date().toLocaleTimeString()
    })).reduce((acc, curr) => ({ ...acc, ...curr }), {}),
    uniqueProfileIds: Array.from(uniqueProfileIds),
    summary: {
        totalProfiles: uniqueProfileIds.size,
        visitorsWithNames: visitors.filter(v => v.name && v.name !== 'Unknown').length,
        visitorsWithPictures: visitors.filter(v => v.picurl).length
    }
};

// Save to JSON file
const resultsFile = path.join(__dirname, 'extracted_data_enhanced.json');
fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2));
console.log(`\n✓ Enhanced results saved to: ${resultsFile}`);

// Also save in a more readable format
const readableFile = path.join(__dirname, 'visitors_list.txt');
let readableContent = 'Facebook Profile Visitors\n';
readableContent += '='.repeat(60) + '\n';
readableContent += `Generated: ${new Date().toLocaleString()}\n`;
readableContent += `Total Visitors: ${visitors.length}\n\n`;

visitors.forEach((visitor, index) => {
    readableContent += `${index + 1}. ${visitor.name} (ID: ${visitor.ident})\n`;
    if (visitor.picurl) {
        readableContent += `   Profile: https://www.facebook.com/profile.php?id=${visitor.ident}\n`;
    }
    readableContent += '\n';
});

fs.writeFileSync(readableFile, readableContent);
console.log(`✓ Readable list saved to: ${readableFile}`);

console.log('\n' + '='.repeat(60));
console.log('Analysis complete!');
console.log('='.repeat(60));
console.log('\nNote: Facebook does not officially provide visitor tracking.');
console.log('The data extracted above may include general user data, not specifically visitors.');
