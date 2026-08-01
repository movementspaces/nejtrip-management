import fs from 'fs';

let content = fs.readFileSync('src/components/ParticipantsPanel.jsx', 'utf-8');

// The original map returns:
// return (
//   <tr style={{...}}>
//   ...
//   </tr>
//   {row.participant_status === ...}
// );
// We need to change `return (` to `return ( <React.Fragment key={row.id}>` and `);` to `</React.Fragment> );`

content = content.replace(
  /                  return \(\n                    <tr/g,
  '                  return (\n                    <React.Fragment key={row.id}>\n                    <tr'
);

content = content.replace(
  /                  \)\;\n                \}\)\;/g,
  '                  </React.Fragment>\n                  );\n                });'
);

fs.writeFileSync('src/components/ParticipantsPanel.jsx', content);
console.log('done');
