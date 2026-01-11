const fs = require('fs');
const path = require('path');

// Color mapping from old orange to new yellow-orange palette
const colorMappings = {
  // Old → New color mappings
  'orange-50': '[#FFFBF7]',
  'orange-100': '[#FFECD1]',
  'orange-200': '[#FFD89E]',
  'orange-300': '[#FFCC80]',
  'orange-400': '[#FFB84D]',
  'orange-500': '[#FFA500]',
  'orange-600': '[#F4B940]',
  'orange-700': '[#D4A574]',
  'orange-800': '[#7A5C3D]',
  'orange-900': '[#2C1810]',
  'orange-950': '[#2C1810]',
  
  // Red variations to warm orange
  'red-50': '[#FFE4C4]',
  'red-100': '[#FFD700]',
  'red-200': '[#FFB84D]',
  'red-500': '[#FF9F43]',
  'red-600': '[#FF9F43]',
  'red-700': '[#FF8C00]',
  'red-900': '[#D4A574]',
  
  // Amber shades
  'amber-50': '[#FFFBF7]',
  'amber-100': '[#FFF8F0]',
  'amber-200': '[#FFECD1]',
  'amber-300': '[#FFD700]',
  'amber-400': '[#F4B940]',
  'amber-500': '[#FFA500]',
  'amber-900': '[#6F4E37]'
};

// Files to update
const filesToUpdate = [
  'src/app/page.tsx',
  'src/app/dashboard/page.tsx',
  'src/app/login/page.tsx',
  'src/app/signup/page.tsx',
  'src/app/members/page.tsx',
  'src/app/membership-requests/page.tsx'
];

function updateColors(filePath) {
  const fullPath = path.join(__dirname, '..', filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  File not found: ${filePath}`);
    return;
  }
  
  let content = fs.readFileSync(fullPath, 'utf8');
  let changeCount = 0;
  
  // Replace each color
  for (const [oldColor, newColor] of Object.entries(colorMappings)) {
    const regex = new RegExp(oldColor, 'g');
    const matches = content.match(regex);
    if (matches) {
      content = content.replace(regex, newColor);
      changeCount += matches.length;
    }
  }
  
  // Write back
  if (changeCount > 0) {
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`✅ Updated ${filePath}: ${changeCount} color replacements`);
  } else {
    console.log(`⏭️  No changes needed in ${filePath}`);
  }
}

console.log('🎨 Starting color theme transformation...\n');

filesToUpdate.forEach(updateColors);

console.log('\n✨ Color theme transformation complete!');
