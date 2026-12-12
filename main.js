const MATERIALS = 'https://www.baps.org/SatsangExam/Studymaterials.aspx';
const PDF = 'https://download.baps.org/Data/Sites/1/Media/DownloadableFile/ExamBooks/';
const PAPER = 'https://download.baps.org/Data/Sites/1/Media/DownloadableFile/';
const BAPS_DOWNLOAD = 'https://www.baps.org/CreateDownloads/download.aspx?fileid=';
const pdfFiles = {
  'Ghanshyam Charitra':'Ghanshyam%20Charitra%2028082026.pdf','Yogiji Maharaj':'Yogiji%20Maharaj%2028082026.pdf','Kishore Satsang Prarambha':'Kishore%20Satsang%20Prarambha%2028082026.pdf',
  'Nilkanth Charitra':'Nilkanth%20Charitra%2028082026.pdf','Satsang Reader Part 1':'Satsang%20Reader%201%2028082026.pdf','Kishore Satsang Pravesh':'Kishore%20Satsang%20Pravesh%2028082026.pdf','Shastriji Maharaj':'Shastriji%20Maharaj%2028082026.pdf',
  'Sahajanand Charitra':'SES09%20Sahajanand%20Charitra-20260918.pdf','Satsang Reader Part 2':'SES11%20Satsang%20Reader%20Part%202-20260918.pdf','Kishore Satsang Parichay':'Kishore%20Satsang%20Parichay%2028082026.pdf','Pragji Bhakta':'SES10%20Pragji%20Bhakta-20260918.pdf',
  'Akshar-Purushottam Upasana':'SES13%20AP%20UPASANA%204E-20260918.pdf','Satsang Reader Part 3':'SES15%20Satsang%20Reader%20Part%203%206E-20260918.pdf','Portraits of Inspiration':'2025-07-08-Portraits%20of%20Inspiration.pdf','Kishore Satsang Pravin':'SES12%20KS%20Pravin%205E-20260918.pdf','Gunatitanand Swami':'SES14%20Gunatitanand%20Swami-20260918.pdf',
  'Pragna 1 · Quotations':'Pragna-1_eng_quatations-Aug2025.pdf','Pragna 1 · Swamini Vato':'Swami_ni_vato_Pragna-1-2.pdf','Invaluable Scriptures of Brahmavidya':'Invaluable%20Scriptures%20of%20Brahmavidya%2020250822.pdf','Pragna 1 · Vachanamrut Sangrah':'2025-08-29-Pragna-1-Vachanamrut-Vachanamrut%20Sangrah.pdf','Hindu Rites and Rituals':'2025-09-08-Hindu%20RitesandRituals-web.pdf','Vachanamrut Glossary':'2025-09-08-Glossary-VachanamrutWeb-Vachanamrut%20Sangrah.pdf',
  'Pragna 2 · Quotations':'Pragna-2_eng_quatations-Aug2025.pdf','Pragna 2 · Swamini Vato':'Swami_ni_vato_Pragna-2-2.pdf','Pragji Bhakta · Life and Work':'Brahmaswarup%20Shri%20Pragji%20Bhakta%20Life%20and%20Work%2020250822.pdf','Yogiji Maharaj · An Unforgettable Guru':'Yogiji%20Maharaj%20An%20Unforgettable%20Guru%2020250822.pdf','Realization of Brahmavidya':'2025-08-29-Realization%20of%20Brahmavidya%20Swaminarayan%20Theology-Brahmavidya%20nu%20Darshan.pdf','Pragna 2 · Vachanamrut Sangrah':'2025-08-29-Pragna-2-Vachanamrut-Vachanamrut%20Sangrah.pdf',
  'Pragna 3 · Quotations':'Pragna-3_eng_quatations-Aug2025.pdf','Gunatitanand Swami · Life and Work Part 1':'Gunatitanand%20Swami%20Life%20&%20Work%20%20Part%201%2020250822.pdf','Gunatitanand Swami · Life and Work Part 2':'Gunatitanand%20Swami%20Life%20&%20Work%20%20Part%202%2020250822.pdf','Royal Path of Brahmavidya Sadhana':'Royal%20Path%20of%20Brahmavidya%20Sadhana%2020250822.pdf','In the Joy of Others':'In%20The%20Joy%20of%20Others%2020250822.pdf','Pragna 3 · Vachanamrut Sangrah':'2025-08-29-Pragna-3-Vachanamrut-Vachanamrut%20Sangrah.pdf'
};
const pdfUrl = title => pdfFiles[title] ? PDF + pdfFiles[title] : '';
const makePaper=(id,level,type,session,title,url)=>({id,level,type,session,title,url});
const fileIdPaper=(level,type,fileId,index)=>makePaper(`${level}-${type}-${fileId.toLowerCase()}`,level,type,'Session not encoded in BAPS file ID',`${type==='pre_test'?'Pre-Test':'Past Exam'} PDF ${index} · BAPS ${fileId.slice(0,8)}`,`${BAPS_DOWNLOAD}${fileId}`);
const examPapers = [
  // Prarambh papers
  makePaper('prarambh-pre-2026-06','prarambh','pre_test','June 2026','June 2026 Prarambh Pre-Test',`${PAPER}ExamPreTestPaper/E2606301.pdf`),
  makePaper('prarambh-pre-2026-01','prarambh','pre_test','January 2026','January 2026 Prarambh Pre-Test',`${PAPER}ExamPreTestPaper/E2601301.pdf`),
  makePaper('prarambh-pre-2025-06','prarambh','pre_test','June 2025','June 2025 Prarambh Pre-Test',`${PAPER}ExamPreTestPaper/E2506301.pdf`),
  makePaper('prarambh-past-2025-07','prarambh','past_exam','July 2025','July 2025 Prarambh Final Exam',`${PAPER}ExamPastPaper/E2507301.pdf`),
  makePaper('prarambh-past-2026-03','prarambh','past_exam','March 2026','March 2026 Prarambh Final Exam',`${PAPER}ExamPastPaper/E2603301.pdf`),
  makePaper('prarambh-past-2026-03-solution','prarambh','past_exam','March 2026','March 2026 Prarambh Final Exam · Solution',`${PAPER}ExamPastPaper/E2603301s.pdf`),
  makePaper('prarambh-past-2026-07','prarambh','past_exam','July 2026','July 2026 Prarambh Final Exam',`${PAPER}ExamPastPaper/E2607301.pdf`),
  // Pravesh papers
  ...[
    ['pre_test','June 2025','Pravesh 2',`${PAPER}ExamPreTestPaper/E2506402.pdf`],['pre_test','June 2025','Pravesh 1',`${PAPER}ExamPreTestPaper/E2506401.pdf`],
    ['pre_test','January 2026','Pravesh 2',`${PAPER}ExamPreTestPaper/E2601402.pdf`],['pre_test','January 2026','Pravesh 1',`${PAPER}ExamPreTestPaper/E2601401.pdf`],
    ['pre_test','June 2026','Pravesh 2',`${PAPER}ExamPreTestPaper/E2606402.pdf`],['pre_test','June 2026','Pravesh 1',`${PAPER}ExamPreTestPaper/E2606401.pdf`],
    ['past_exam','July 2025','Pravesh 2',`${PAPER}ExamPastPaper/E2507402.pdf`],['past_exam','July 2025','Pravesh 1',`${PAPER}ExamPastPaper/E2507401.pdf`],
    ['past_exam','March 2026','Pravesh 2',`${PAPER}ExamPastPaper/E2603402.pdf`],['past_exam','March 2026','Pravesh 2 · Solution',`${PAPER}ExamPastPaper/E2603402s.pdf`],
    ['past_exam','March 2026','Pravesh 1',`${PAPER}ExamPastPaper/E2603401.pdf`],['past_exam','March 2026','Pravesh 1 · Solution',`${PAPER}ExamPastPaper/E2603401s.pdf`],
    ['past_exam','July 2026','Pravesh 2',`${PAPER}ExamPastPaper/E2607402.pdf`],['past_exam','July 2026','Pravesh 1',`${PAPER}ExamPastPaper/E2607401.pdf`]
  ].map(([type,session,paper,url],i)=>makePaper(`pravesh-${type}-${i+1}`,'pravesh',type,session,`${session} ${type==='pre_test'?'Pre-Test':'Final Exam'} · ${paper}`,url)),
  // Parichay papers
  ...[
    ['pre_test','February 2025','Parichay 2',`${PAPER}ExamPreTestPaper/E2502502.pdf`],['pre_test','February 2025','Parichay 1',`${PAPER}ExamPreTestPaper/E2502501.pdf`],
    ['pre_test','June 2025','Parichay 2',`${PAPER}ExamPreTestPaper/E2506502.pdf`],['pre_test','June 2025','Parichay 1',`${PAPER}ExamPreTestPaper/E2506501.pdf`],
    ['pre_test','January 2026','Parichay 2',`${PAPER}ExamPreTestPaper/E2601502.pdf`],['pre_test','January 2026','Parichay 1',`${PAPER}ExamPreTestPaper/E2601501.pdf`],
    ['pre_test','June 2026','Parichay 2',`${PAPER}ExamPreTestPaper/E2606502.pdf`],['pre_test','June 2026','Parichay 1',`${PAPER}ExamPreTestPaper/E2606501.pdf`],
    ['past_exam','March 2025','Parichay 2',`${PAPER}ExamPastPaper/E2503502.pdf`],['past_exam','March 2025','Parichay 2 · Solution',`${PAPER}ExamPastPaper/E2503502s.pdf`]
  ].map(([type,session,paper,url],i)=>makePaper(`parichay-${type}-${i+1}`,'parichay',type,session,`${session} ${type==='pre_test'?'Pre-Test':'Final Exam'} · ${paper}`,url)),
  ...['810A9921-F095-4488-B355-447342BE28FC','EF395036-5B94-4C05-A49F-32ADA968F396','E478D72E-1FE6-468C-B0C5-0DCEB2123AE5','46B755A9-49D2-4D10-96CC-BA2593B5A419','67A973A2-9CC5-42B6-ABC0-E1BCD61813A7','891FA67E-4859-471E-B866-51EBE4BA58A2','C813827F-E843-4A2D-A697-039496A80313','9AAAEB48-E529-473D-89F2-4E4C45904ACD','0F2F41AC-C2C8-46A3-8AB0-D3E73F83C5AC','0157692A-2989-44BF-837E-663934901312'].map((id,i)=>fileIdPaper('parichay','past_exam',id,i+1)),
  // Pravin pre-tests and past exams supplied from the official BAPS library.
  ...['659687D8-63BF-4471-BEB3-AB15F12E4E0E','D4A7F981-4F0B-49A5-8485-D1F7D01FF5CD','9FC27AA7-38EA-4865-918F-0ED4072D3F6E','7C639755-AA72-4081-8388-10EEF8C76E32','141CBFC5-3D48-4602-AD6A-FADED38F7A68','8E097056-693A-4E44-A607-466A6EEE9CA3','0541967D-FF13-4A58-BDD4-3F552F0431CD','5D6BC25C-D286-491D-A44C-5539C0D725AE'].map((id,i)=>fileIdPaper('pravin','pre_test',id,i+1)),
  ...['8400DCCF-66DE-4E89-B38C-36296072C32A','DCEA5ABB-2695-41CE-A32C-A3CCBD2FDDF1','5DE3E4A6-F262-4106-ACC6-6C9A58A996A9','B520A46D-F8A5-4DE7-8DF9-F1EB429F78E2','56E52223-938B-4EB6-B7B5-E999DEEA1D71','3F7B6AC6-3E8C-4FB6-B421-0E269B7A36E3','7FEB21F4-6DD9-48AA-97AC-1D64C05A3059','F24C6077-61F1-4646-B7E7-7FF0769B1D79','3A2BE7EC-3B95-4F72-A392-E34A3D917677','483C782E-4AE4-4E86-A506-E5B54FD93494','06A6542D-3D35-4351-82FB-3B863A0C761F','14C98BDF-AC4B-4320-B812-D438E7FCDF59'].map((id,i)=>fileIdPaper('pravin','past_exam',id,i+1)),
  // Pragna 1 pre-tests and past exams supplied from the official BAPS library.
  ...['1AA09E1E-78D1-4663-852F-72904A123E20','52756A11-0608-47D6-B296-B6182A4C6BFE','41C227E2-E5E5-45F6-943E-882BF39B8DD6','3295B3B4-616C-48BC-B697-EDC9BEDAECB4'].map((id,i)=>fileIdPaper('pragna-1','pre_test',id,i+1)),
  ...['0D644194-1303-44DA-9BF7-12CC0D4DB0ED','AE6D2CBB-339B-4E36-A1A2-B34353E3FB7D','CD3B66FE-7C9B-49F5-A19C-1791C3A1D35B','05A89D04-ADDE-4370-BC9C-E490E64A5628','189CE44F-7515-4D10-9E66-7490AD8D6F91','21C5E20F-C2FD-4EE1-8A9E-FCDA6BA7582A','9D4DB4EF-EECE-4A2F-B040-B8B1EB53061C','26020233-8E64-49D2-BEA4-907B625AC77B'].map((id,i)=>fileIdPaper('pragna-1','past_exam',id,i+1)),
  // Pragna 2 pre-tests and past papers.
  ...['2AE55A54-1498-4A49-A8F0-44CC639D0F0D','6D7BE819-782F-41EE-AFC8-E7B2A5E1BB60','D6C9CA57-15DD-42A9-B634-022CB97C02B6','CF41B494-83CA-47C8-A515-9FE48F8A5A92'].map((id,i)=>fileIdPaper('pragna-2','pre_test',id,i+1)),
  ...['F4BC2211-68C3-44BB-87CE-30F9D2738D60','7C0DF579-9434-44F0-9C99-3D2260AA6279','914F528B-6BC1-415D-9DAE-313624858E5C','70043F5D-11A3-4D79-8A26-D009B8298383','7289153D-7315-4C5A-9F6F-FF3FEF63CB8A','E669904D-EA0E-4735-8284-CF382C246FB0','DFFACB74-B44B-4A57-B1B0-110E2E0E85EE','FF2D83E6-F103-43C6-9389-977377E73F9A'].map((id,i)=>fileIdPaper('pragna-2','past_exam',id,i+1)),
  // Pragna 3 pre-test and past papers
  ...['421431E3-9CBF-42C5-9BF6-C9A94C94BCD3','FE72C9D9-82F3-412E-983A-4B93B1C4A88E','9DA3EEF7-566E-412D-A6A6-D34FE37CB47D','6FD15D70-AD36-4C4D-9144-B1239FBF1606'].map((id,i)=>fileIdPaper('pragna-3','pre_test',id,i+1)),
  ...['48CCB5C3-F8A4-411C-97AF-F377D5A99529','294BFF5C-F136-4529-A942-102E59BC5679','A312BEE4-0FB5-4DD6-942A-7D72A75459DD','0F1DCDDE-2D18-4E28-A17F-A3C42221C047','12223DC2-72B2-4702-A114-FEF5D22948B5','A6E540DC-68D3-4E58-9829-95C469381383','DE3EB731-128A-4CF0-B24D-9F4960CE1D84','ABAF370B-8633-4280-9857-9C33269DA02E'].map((id,i)=>fileIdPaper('pragna-3','past_exam',id,i+1))
];
const levels = [
  {id:'prarambh',name:'Satsang Prarambh',short:'Prarambh',icon:'✦',books:['Ghanshyam Charitra','Yogiji Maharaj','Kishore Satsang Prarambha']},
  {id:'pravesh',name:'Satsang Pravesh',short:'Pravesh',icon:'◈',books:['Nilkanth Charitra','Satsang Reader Part 1','Shastriji Maharaj','Kishore Satsang Pravesh']},
  {id:'parichay',name:'Satsang Parichay',short:'Parichay',icon:'❋',books:['Sahajanand Charitra','Satsang Reader Part 2','Pragji Bhakta','Kishore Satsang Parichay']},
  {id:'pravin',name:'Satsang Pravin',short:'Pravin',icon:'✧',books:['Akshar-Purushottam Upasana','Satsang Reader Part 3','Portraits of Inspiration','Gunatitanand Swami','Kishore Satsang Pravin']},
  {id:'pragna-1',name:'Satsang Pragna 1',short:'Pragna 1',icon:'ॐ',pragnaNumber:1,books:['Pragna 1 · Quotations','Pragna 1 · Swamini Vato','Invaluable Scriptures of Brahmavidya','Pragna 1 · Vachanamrut Sangrah','Hindu Rites and Rituals','Vachanamrut Glossary']},
  {id:'pragna-2',name:'Satsang Pragna 2',short:'Pragna 2',icon:'ॐ',pragnaNumber:2,books:['Pragna 2 · Quotations','Pragna 2 · Swamini Vato','Pragji Bhakta · Life and Work','Yogiji Maharaj · An Unforgettable Guru','Realization of Brahmavidya','Pragna 2 · Vachanamrut Sangrah']},
  {id:'pragna-3',name:'Satsang Pragna 3',short:'Pragna 3',icon:'ॐ',pragnaNumber:3,books:['Pragna 3 · Quotations','Gunatitanand Swami · Life and Work Part 1','Gunatitanand Swami · Life and Work Part 2','Royal Path of Brahmavidya Sadhana','In the Joy of Others','Pragna 3 · Vachanamrut Sangrah']}
];
const footerQuotes = [
  {text:'In the joy of others lies our own.', attribution:'Pramukh Swami Maharaj'},
  {text:'A person who lets go of vanity and worships God stands out as an exceptionally great devotee', attribution:'Vachanamrut · Gadhada II-41'},
  {text:'Someone who truly loves God will never knowingly disobey His commands', attribution:'Vachanamrut · Kariyani 11'},
  {text:'Turning to a true saint (Satpurush) can transform even someone burdened by heavy past mistakes into someone pure', attribution:'Vachanamrut · Vartal 14'},
  {text:'When you truly grasp the greatness of your goal and spiritual guide, nothing becomes impossible to endure or sacrifice for that purpose', attribution:'Vachanamrut · Loya 3'},
  {text:'Even if a catastrophe as vast as cosmic dissolution strikes, someone with firm faith looks only to God for protection and refuses to be shaken', attribution:'Vachanamrut · Vartal 5'}
];
const rawQuestionBank = Array.isArray(window.SATSANG_QUESTION_BANK) ? window.SATSANG_QUESTION_BANK : [];
const isValidQuestion=q=>q&&typeof q.id==='string'&&typeof q.examLevel==='string'&&['textbook','pre_test','past_exam'].includes(q.sourceType)&&typeof q.bookTitle==='string'&&q.chapterNumber!==undefined&&typeof q.chapterTitle==='string'&&['easy','medium','hard'].includes(q.difficulty)&&typeof q.questionText==='string'&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(x=>typeof x==='string')&&Number.isInteger(q.correctOptionIndex)&&q.correctOptionIndex>=0&&q.correctOptionIndex<4&&typeof q.chapterSummary==='string'&&typeof q.bookExcerpt==='string'&&(!['pre_test','past_exam'].includes(q.sourceType)||typeof q.sourcePaper==='string');
const questionBank = rawQuestionBank.filter(isValidQuestion);
const savedQuestionTotal=Number(localStorage.getItem('satsang-question-total'))||20;
const savedLevel=localStorage.getItem('satsang-level');
const state = {level:savedLevel==='pragna'?'pragna-1':savedLevel,page:'welcome',book:null,paperId:null,source:'everything',difficulty:'medium',questionTotal:Math.min(20,Math.max(6,savedQuestionTotal)),timed:false,quiz:[],answers:{},bookmarks:[],current:0,filter:'all',dark:localStorage.getItem('satsang-dark')==='true',drawer:null,reviewSet:null,reviewed:[],quoteIndex:0};
let quoteTimer;
const $ = (s,root=document)=>root.querySelector(s);
const currentLevel=()=>levels.find(x=>x.id===state.level)||levels[0];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brandMark=()=>'<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36" width="25" height="25" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M11 8v13a7 7 0 0 0 14 0V8" stroke="#d97706" stroke-width="3.5"/><circle cx="18" cy="21" r="3.2" fill="#c62828"/></svg></span>';
const levelMatch=(value,bookTitle='')=>{const v=String(value||'').toLowerCase().replace(/^satsang\s+/,'');const l=currentLevel();return [l.id,l.short,l.name,l.name.replace(/^Satsang /,'')].some(x=>v===x.toLowerCase())||(l.pragnaNumber!==undefined&&(new RegExp(`^pragna[- ]?${l.pragnaNumber}$`).test(v)||(v==='pragna'&&l.books.includes(bookTitle))));};
const levelQuestions=()=>questionBank.filter(q=>levelMatch(q.examLevel,q.bookTitle));
const scopeQuestions=()=>levelQuestions().filter(q=>state.source==='everything'||(state.source==='textbooks'&&q.sourceType==='textbook')||(state.source==='pre_test'&&q.sourceType==='pre_test')||(state.source==='past_exam'&&q.sourceType==='past_exam')||(state.source==='book'&&q.bookTitle===state.book));
const questionCount=({source,book}={})=>levelQuestions().filter(q=>(!source||source==='everything'||(source==='textbooks'&&q.sourceType==='textbook')||(source==='book'?true:q.sourceType===source))&&(!book||q.bookTitle===book)).length;
const paperSessions=type=>[...new Set(levelQuestions().filter(q=>q.sourceType===type&&q.sourcePaper).map(q=>q.sourcePaper))];
const levelPapers=()=>examPapers.filter(p=>p.level===currentLevel().id);
const sourceBadge=q=>q.sourceType==='textbook'?`📖 ${esc(q.bookTitle)}${q.chapterNumber!==undefined?` • Ch. ${esc(q.chapterNumber)}`:''}`:q.sourceType==='pre_test'?`📝 Pre-Test Paper (${esc(q.sourcePaper||'Session unavailable')}) • ${esc(q.bookTitle)}`:`🏛️ Past Exam (${esc(q.sourcePaper||'Session unavailable')}) • ${esc(q.bookTitle)}`;
const shuffle=list=>{const shuffled=[...list];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}return shuffled};
function shuffleQuestionOptions(questions){
  const correctPositions=[];
  for(let i=0;i<questions.length;i+=4)correctPositions.push(...shuffle([0,1,2,3]).slice(0,Math.min(4,questions.length-i)));
  return questions.map((question,index)=>{
    const correctIndex=question.correctOptionIndex,correctPosition=correctPositions[index];
    const options=shuffle(question.options.map((text,optionIndex)=>({text,optionIndex})).filter(option=>option.optionIndex!==correctIndex));
    options.splice(correctPosition,0,{text:question.options[correctIndex],optionIndex:correctIndex});
    return {...question,options:options.map(option=>option.text),correctOptionIndex:correctPosition};
  });
}
function practiceHistoryKey(){return `satsang-seen:${state.level}:${state.source}:${state.source==='book'?state.book:'all'}`;}
function selectPracticeQuestions(){
  const available=scopeQuestions();
  if(!available.length)return [];
  const key=practiceHistoryKey();
  let seen=[];
  try{seen=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(seen))seen=[];}catch{seen=[];}
  let unseen=available.filter(q=>!seen.includes(q.id));
  // Start a fresh learning cycle only after every question in this scope was seen.
  if(!unseen.length){seen=[];unseen=available;}
  const candidates=unseen.length>=Math.min(state.questionTotal,available.length)?unseen:[...unseen,...available.filter(q=>seen.includes(q.id))];
  const preferred=shuffle(candidates.filter(q=>q.difficulty===state.difficulty));
  const fill=shuffle(candidates.filter(q=>q.difficulty!==state.difficulty));
  const pool=preferred.length>=state.questionTotal?preferred:[...preferred,...fill.slice(0,Math.max(0,state.questionTotal-preferred.length))];
  let picked;
  if(state.source!=='textbooks')picked=shuffle(pool).slice(0,state.questionTotal);
  else{
    const groups=Object.groupBy?Object.groupBy(pool,q=>q.bookTitle):pool.reduce((m,q)=>((m[q.bookTitle]??=[]).push(q),m),{});
    const books=shuffle(Object.keys(groups)),queues=Object.fromEntries(books.map(b=>[b,shuffle(groups[b])]));
    picked=[];
    while(picked.length<state.questionTotal&&books.some(b=>queues[b].length))for(const b of books)if(queues[b].length&&picked.length<state.questionTotal)picked.push(queues[b].pop());
  }
  const nextSeen=[...new Set([...seen,...picked.map(q=>q.id)])];
  localStorage.setItem(key,nextSeen.length>=available.length?'[]':JSON.stringify(nextSeen));
  return shuffleQuestionOptions(picked);
}
const welcomeLevelArt = {
  prarambh: 'mala',
  pravesh: 'namaste',
  parichay: 'lotus-hand',
  pravin: 'aarti',
  'pragna-1': 'book',
  'pragna-2': 'mandir',
  'pragna-3': 'blessing'
};

const welcomeIcon = (name, className) => `<svg class="${className}" aria-hidden="true" focusable="false"><use href="./welcome-icons.svg#${name}"/></svg>`;

function render() {
  window.clearInterval(quoteTimer);
  document.body.classList.toggle('dark', state.dark);
  $('#app').innerHTML = state.page === 'welcome' || !state.level ? welcome() : layout();
  bind();
  if (state.page === 'arcade') bindArcade();
  const progressHost = $('[data-study-progress]');
  if (!progressHost) return;
  progressHost.addEventListener('click', event => {
    if (!event.target.closest('[data-progress-retry]')) return;
    progressHost.focus({ preventScroll: true });
    void refreshDashboardProgress();
  });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    quoteTimer = window.setInterval(() => {
      state.quoteIndex = (state.quoteIndex + 1) % footerQuotes.length;
      const quote = footerQuotes[state.quoteIndex];
      $('.quote-copy').textContent = quote.text;
      $('.quote-attribution').textContent = '— ' + quote.attribution;
    }, 30000);
  }
}

function welcome() {
  return `
    <div class="welcome welcome-scene">
      <header class="welcome-nav">
        <a class="welcome-brand" href="./index.html">${welcomeIcon('tilak', 'welcome-brand-mark')}<span>Satsang Study</span></a>
        <button type="button" class="theme-toggle welcome-theme" data-action="theme" aria-label="Toggle dark mode" aria-pressed="${state.dark}">
          ${welcomeIcon(state.dark ? 'sun' : 'moon', 'welcome-theme-icon')}
        </button>
      </header>
      <main class="welcome-hero">
        <h1>Jay Swaminarayan</h1>
        <div class="welcome-divider" aria-hidden="true">${welcomeIcon('lotus', 'welcome-lotus')}</div>
        <div class="level-grid" role="group" aria-label="Choose your exam level">
          ${levels.map(level => `
            <button type="button" class="level-card" data-level="${level.id}">
              ${welcomeIcon(welcomeLevelArt[level.id], 'welcome-level-art')}
              <span class="welcome-level-name">${level.name}</span>
              ${welcomeIcon('chevron', 'welcome-chevron')}
            </button>`).join('')}
        </div>
      </main>
      <footer class="welcome-footer">
        <em>A little progress every day adds up.</em>
        <a href="${MATERIALS}" target="_blank" rel="noreferrer">Official study materials ${welcomeIcon('external', 'welcome-external')}</a>
      </footer>
    </div>`;
}

function layout() {
  const isDashboard = state.page === 'home';
  const isLibrary = state.page === 'library';
  const usesStudyShell = isDashboard || isLibrary;
  const gamesActive = ['games', 'arcade', 'game', 'game-setup', 'game-results'].includes(state.page);
  return `<div class="shell${usesStudyShell ? ' study-shell' : ''}${isDashboard ? ' dashboard-shell' : isLibrary ? ' library-shell' : ''}">
    <header class="topbar">
      <a class="brand" href="./index.html" aria-label="Satsang Study">
        ${usesStudyShell ? welcomeIcon('tilak', 'study-brand-mark') : brandMark()}
        <span>Satsang<span class="brand-light">Study</span></span>
      </a>
      <nav class="topnav" aria-label="Study navigation">
        <button type="button" data-action="home" class="nav-link ${usesStudyShell ? 'active' : ''}" aria-label="Home"${isDashboard ? ' aria-current="page"' : ''}>
          ${usesStudyShell ? welcomeIcon('home', 'study-home-icon') : '<span aria-hidden="true">⌂</span>'} Home
        </button>
        <button type="button" data-page="games" class="nav-link games-tab ${gamesActive ? 'active' : ''}">Games</button>
        <button type="button" class="level-pill" data-action="levels">${currentLevel().name}<span aria-hidden="true">⌄</span></button>
      </nav>
      <button type="button" class="theme-toggle" data-action="theme" aria-label="Toggle dark mode" aria-pressed="${state.dark}">
        ${usesStudyShell ? welcomeIcon(state.dark ? 'sun' : 'moon', 'study-theme-icon') : (state.dark ? '☼' : '☾')}
      </button>
    </header>
    <main class="main-area" tabindex="-1">${isDashboard ? dashboard() : state.page==='library'?library():state.page==='reader'?reader():state.page==='paper-reader'?paperReader():state.page==='config'?config():state.page==='quiz'?quiz():state.page==='results'?results():state.page==='games'?gamesPage():state.page==='arcade'?arcadePage():state.page==='game-setup'?ravanGameSetup():state.page==='game'?ravanGamePlay():state.page==='game-results'?ravanGameResults():review()}</main>
    ${usesStudyShell ? '' : `<footer class="site-footer"><span>Made for a steady, thoughtful study practice.</span><a href="${MATERIALS}" target="_blank" rel="noreferrer">BAPS official materials ↗</a></footer>`}
  </div>${state.drawer ? drawer() : ''}${state.modal ? levelModal() : ''}`;
}

const dashboardWeekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const failedProgressWrites = new Set();
let dashboardProgressView;

function dashboardProgress() {
  const level = currentLevel();
  const view = dashboardProgressView?.level === level.id ? dashboardProgressView : { status: 'loading' };
  const { data, status, pending, rejected } = view;
  const bankIds = new Set(levelQuestions().map(question => question.id));
  const covered = data ? new Set(data.uniqueQuestionIds.filter(id => bankIds.has(id))).size : 0;
  const coverage = data && bankIds.size ? Math.round(100 * covered / bankIds.size) : null;
  const accuracy = data?.answered ? Math.round(100 * data.correct / data.answered) + '%' : '—';
  const maxDaily = Math.max(1, ...(data?.days.map(day => day.answered) ?? []));
  const heading = status === 'loading' ? 'Loading study progress…' : status === 'error'
    ? 'Study progress is unavailable.' : pending ? 'Practice is waiting to sync.' : '';
  const warning = rejected || failedProgressWrites.has(level.id) ? 'Some practice could not be saved.' : '';
  const retry = status === 'error' || Boolean(pending);

  return `<div class="dashboard-progress">
    <div class="dashboard-coverage">
      <div class="dashboard-ring"${coverage === null ? '' : ` role="img" aria-label="${covered} of ${bankIds.size} unique questions answered"`}>
        <svg viewBox="0 0 132 132" aria-hidden="true" focusable="false">
          <circle class="dashboard-ring-track" cx="66" cy="66" r="59"/>
          ${coverage ? `<circle class="dashboard-ring-fill" cx="66" cy="66" r="59" pathLength="100" stroke-dasharray="${coverage} 100" transform="rotate(-90 66 66)"/>` : ''}
        </svg>
        <div class="dashboard-ring-text">${coverage === null ? '' : '<span class="sr-only">Question bank coverage: </span>'}
          <strong data-progress-coverage>${coverage === null ? '—' : coverage + '%'}</strong>
          <span>Bank covered</span>
        </div>
      </div>
    </div>
    <dl class="dashboard-totals">
      <div><dt>Questions answered</dt><dd data-progress-answered>${data?.answered.toLocaleString() ?? '—'}</dd></div>
      <div><dt>Overall accuracy</dt><dd data-progress-accuracy>${accuracy}</dd></div>
      <div><dt>Books</dt><dd>${level.books.length}</dd></div>
    </dl>
    <ol class="dashboard-chart" aria-label="Questions answered this week, Monday through Sunday">
      ${dashboardWeekdays.map((weekday, index) => {
        const day = data?.days[index];
        const date = day?.date;
        const label = day ? `${weekday}, ${date}: ${day.answered} answered` : weekday;
        return `<li class="dashboard-day${data && date === data.today ? ' dashboard-today' : ''}"${day ? ` data-progress-day="${esc(date)}" data-answered="${day.answered}"` : ''} title="${esc(label)}">
          <span class="sr-only">${esc(label)}</span>
          <span class="dashboard-bar-slot" aria-hidden="true">${day?.answered ? `<span class="dashboard-bar" style="--bar-size:${100 * day.answered / maxDaily}%"><span>${day.answered}</span></span>` : ''}</span>
          <span aria-hidden="true">${weekday}</span>
        </li>`;
      }).join('')}
    </ol>
    <div class="dashboard-progress-note" role="status"${heading || warning ? '' : ' hidden'}>
      ${[heading, warning].filter(Boolean).join(' ')}
      ${retry ? '<button type="button" data-progress-retry>Retry</button>' : ''}
    </div>
  </div>`;
}

function updateDashboardProgress() {
  const host = $('[data-study-progress]');
  if (host) host.innerHTML = dashboardProgress();
}

async function refreshDashboardProgress() {
  const level = currentLevel().id;
  const view = { level, status: 'loading' };
  dashboardProgressView = view;
  updateDashboardProgress();
  try {
    view.data = await studyProgress.load(level);
    view.status = 'ready';
  } catch {
    view.status = 'error';
  }
  try {
    Object.assign(view, studyProgress.queueStatus(level));
  } catch {
    view.status = 'error';
  }
  if (dashboardProgressView === view && state.page === 'home' && currentLevel().id === level) {
    updateDashboardProgress();
  }
}

function openDashboard() {
  state.page = 'home';
  state.drawer = null;
  state.modal = false;
  state.reviewSet = null;
  dashboardProgressView = undefined;
  render();
  window.scrollTo(0, 0);
  $('.main-area').focus({ preventScroll: true });
  void refreshDashboardProgress();
}

function dashboard() {
  const quote = footerQuotes[state.quoteIndex];
  return `
    <div class="dashboard-content">
      <div class="dashboard-greeting">
        <h1>Jay Swãminãrãyan</h1>
        <div class="study-divider" aria-hidden="true">${welcomeIcon('lotus', 'study-lotus')}</div>
      </div>
      <section class="dashboard-progress-host" data-study-progress aria-label="Study progress" tabindex="-1">${dashboardProgress()}</section>
      <div class="dashboard-cards" role="group" aria-label="Study tools">
        <button type="button" class="dashboard-card" data-page="library">
          ${welcomeIcon('dashboard-book', 'dashboard-card-art')}
          <span>Read and Study</span>
        </button>
        <button type="button" class="dashboard-card" data-page="config">
          ${welcomeIcon('lotus', 'dashboard-card-art dashboard-card-lotus')}
          <span>Practice Tests</span>
        </button>
        <button type="button" class="dashboard-card" data-action="missed">
          ${welcomeIcon('dashboard-lamp', 'dashboard-card-art')}
          <span>Quick Review</span>
        </button>
      </div>
      <figure class="dashboard-quote">
        <blockquote><q class="quote-copy">${esc(quote.text)}</q></blockquote>
        <figcaption class="quote-attribution">— ${esc(quote.attribution)}</figcaption>
      </figure>
    </div>`;
}
function library() {
  const level = currentLevel();
  return `<div class="library-content">
    <button type="button" class="library-back" data-action="home"><span aria-hidden="true">←</span> Dashboard</button>
    <div class="library-heading">
      <h1>${esc(level.name)}</h1>
      <div class="study-divider" aria-hidden="true">${welcomeIcon('lotus', 'study-lotus')}</div>
    </div>
    <ul class="library-books" aria-label="Study books">
      ${level.books.map(book => `<li class="library-book">
        <h2>${esc(book)}</h2>
        <button type="button" data-read="${esc(book)}" aria-label="Read ${esc(book)}">Read</button>
      </li>`).join('')}
    </ul>
  </div>`;
}
function pdfViewer(url,title){return `<iframe class="pdf-frame" title="${esc(title)} PDF reader" src="${url}#toolbar=1&navpanes=0&view=FitH" loading="eager" allow="fullscreen"></iframe>`}
function reader(){const b=state.book||currentLevel().books[0],url=pdfUrl(b);return `<div class="reader-head"><button class="back-link" data-page="library">← &nbsp;Library</button><span class="reader-label">${currentLevel().name.toUpperCase()} &nbsp;·&nbsp; OFFICIAL TEXT</span></div><div class="reader-layout"><aside class="chapter-sidebar"><span class="eyebrow">IN THIS BOOK</span><h3>${esc(b)}</h3><div class="chapter-placeholder"><span class="chapter-number">PDF</span><p>Read the official book here. Use the PDF controls to navigate pages and chapters.</p></div><span class="embedded-label">READING IN APP</span></aside><section class="reader-page"><div class="reader-toolbar"><span>OFFICIAL BAPS TEXT · PDF READER</span><a class="reader-status" href="${url}" target="_blank" rel="noreferrer">Open original PDF ↗</a></div>${url?pdfViewer(url,b):`<div class="pdf-unavailable"><span>◈</span><strong>PDF link not available</strong><p>This title does not have a direct PDF link yet.</p></div>`}<div class="reader-bottom"><span>✧ &nbsp;Your reading progress is yours to set.</span><button data-page="config" data-book="${esc(b)}">Test me on this book <b>→</b></button></div></section></div>`}
function paperReader(){const paper=examPapers.find(p=>p.id===state.paperId);return `<div class="reader-head"><button class="back-link" data-page="config">← &nbsp;Practice sources</button><span class="reader-label">${currentLevel().name.toUpperCase()} &nbsp;·&nbsp; OFFICIAL PAPER</span></div><section class="paper-reader"><div class="reader-toolbar"><span>${esc(paper?.title||'Official exam paper')}</span><a class="reader-status" href="${paper?.url||'#'}" target="_blank" rel="noreferrer">Open original PDF ↗</a></div>${paper?pdfViewer(paper.url,paper.title):'<p>Paper unavailable.</p>'}<p class="paper-reader-note">Official BAPS PDF · displayed in the in-app viewer</p></section>`}
function sourceOption(id,title,description,icon,tag='',book=''){const count=id==='book'?questionCount({source:'textbooks',book}):questionCount({source:id});const selected=id==='book'?state.source==='book'&&state.book===book:state.source===id;return `<button class="source-option ${selected?'selected':''}" data-source="${id}" ${book?`data-book="${esc(book)}"`:''}><span class="scope-icon">${icon}</span><span class="source-option-copy"><strong>${title}</strong><small>${description}</small>${tag?`<em>${tag}</em>`:''}</span><span class="source-count"><b>${count}</b><small>questions</small></span><span class="scope-check">${selected?'✓':''}</span></button>`}
function paperOption(type,title,icon){const sessions=paperSessions(type),papers=levelPapers().filter(p=>p.type===type),count=questionCount({source:type}),subtitle=sessions.length?sessions.join(' · '):`${papers.length} official PDF${papers.length===1?'':'s'} available · ${count} verified MCQs`;return `<div class="paper-source"><div class="paper-source-choice">${sourceOption(type,title,subtitle,icon,`${papers.length} paper PDFs`)}</div><div class="paper-links">${papers.map(p=>`<button class="paper-link" data-paper="${p.id}"><span>PDF</span><span>${esc(p.title)}</span><b>Read in app ↗</b></button>`).join('')}</div></div>`}
function config() {
  const available = scopeQuestions().length;
  const paceAvailable = scopeQuestions().filter(q => q.difficulty === state.difficulty).length;
  const books = currentLevel().books.map((book, index) => {
    const count = questionCount({source: 'book', book});
    const selected = state.source === 'book' && state.book === book;
    return `<button class="book-scope-card ${selected ? 'selected' : ''}" data-source="book" data-book="${esc(book)}"><span class="book-scope-icon">${['✧','◈','❋','✦','ॐ'][index % 5]}</span><span class="book-scope-copy"><strong>${esc(book)}</strong><small>${count} ${count === 1 ? 'question' : 'questions'}</small></span><span class="scope-check">${selected ? '✓' : '○'}</span></button>`;
  }).join('');
  const difficultyOptions = [
    ['easy', 'Easy', 'Build a strong foundation', '◌'],
    ['medium', 'Medium', 'Go a little deeper', '◉'],
    ['hard', 'Hard', 'Stretch your understanding', '✴']
  ].map(([id, name, description, icon]) => `<button class="difficulty-card ${state.difficulty === id ? 'selected' : ''}" data-difficulty="${id}"><span class="difficulty-icon">${icon}</span><strong>${name}</strong><small>${description}</small><span class="radio-dot">${state.difficulty === id ? '●' : '○'}</span></button>`).join('');
  const master = `<button type="button" class="featured-source ${state.source === 'everything' ? 'selected' : ''}" data-source="everything"><span class="featured-source-main"><span class="source-icon-large">✳</span><span><b>Everything</b><small>One unified pool across available textbook questions, official Pre-Tests, and Past Exams for this level.</small><em>Textbooks + Pre-Tests + Past Exams</em></span><span class="scope-check">${state.source === 'everything' ? '✓' : '○'}</span></span><span class="featured-source-meta"><span>${questionCount({source: 'everything'})} questions available</span><span>Comprehensive master question bank</span></span></button>`;
  const paperCard = (type, title, icon, description) => {
    const papers = levelPapers().filter(p => p.type === type);
    const count = questionCount({source: type});
    const selected = state.source === type;
    return `<section class="source-card ${selected ? 'selected' : ''}"><button type="button" class="source-card-choice ${selected ? 'selected' : ''}" data-source="${type}"><span class="source-card-icon">${icon}</span><span class="source-card-copy"><strong>${title}</strong><small>${description}</small><em>${papers.length} official PDF${papers.length === 1 ? '' : 's'} · ${count} questions</em></span><span class="scope-check">${selected ? '✓' : '○'}</span></button>${papers.length ? `<details class="source-papers"><summary>View available papers</summary><div class="paper-links">${papers.map(p => `<button class="paper-link" data-paper="${p.id}"><span>PDF</span><span>${esc(p.title)}</span><b>Read in app ↗</b></button>`).join('')}</div></details>` : ''}</section>`;
  };
  return `<div class="config-wrap practice-config"><button class="back-link" data-action="home">← &nbsp;Dashboard</button><div class="config-intro"><div class="eyebrow"><span class="eyebrow-dot"></span> PRACTICE SETUP &nbsp;·&nbsp; STEP 1 OF 2</div><h1>Make it <em>your practice.</em></h1><p class="muted">Pick a question source, then set a pace that works for you.</p></div>
    <div class="setup-master">${master}</div>
    <div class="setup-source-grid"><button type="button" class="source-card-choice ${state.source === 'textbooks' ? 'selected' : ''}" data-source="textbooks"><span class="source-card-icon">📚</span><span class="source-card-copy"><strong>All Textbooks Only</strong><small>Practice across every syllabus book.</small><em>${questionCount({source: 'textbooks'})} questions · excludes papers</em></span><span class="scope-check">${state.source === 'textbooks' ? '✓' : '○'}</span></button>${paperCard('pre_test', 'Pre-Test Papers Only', '📝', 'Official practice papers.')}${paperCard('past_exam', 'Past Exam Papers Only', '🏛️', 'Released final exam papers.')}</div>
    <div class="setup-divider"><span>OR CHOOSE A BOOK</span></div>
    <section class="setup-books"><div class="setup-section-heading"><div><span class="eyebrow">YOUR SYLLABUS</span><h2>Practice by book</h2></div><span>${currentLevel().books.length} ${currentLevel().books.length === 1 ? 'book' : 'books'}</span></div><div class="book-scope-grid">${books}</div></section>
    <div class="config-section pace-section"><div class="config-section-heading"><span class="step-num">✳</span><div><h2>Choose your pace</h2><p>Pick a challenge and decide how many questions to take on.</p></div></div><div class="difficulty-grid">${difficultyOptions}</div><div class="question-count-control"><div class="question-count-heading"><label for="question-count-slider">Questions in this session</label><output id="question-count-output" for="question-count-slider">${state.questionTotal}</output></div><input id="question-count-slider" type="range" min="6" max="20" step="1" value="${state.questionTotal}" aria-label="Number of questions" data-question-count><div class="question-count-scale"><span>6 · Quick practice</span><span>20 · Full session</span></div><p class="question-count-note">${paceAvailable} ${state.difficulty} ${paceAvailable === 1 ? 'question matches' : 'questions match'} this source (${available} total). If needed, the session fills from other difficulty tiers.</p></div><button class="timer-toggle ${state.timed ? 'on' : ''}" data-action="timer"><span class="timer-icon">◷</span><span><strong>Exam timer</strong><small>Practice with a 15-minute timer</small></span><span class="switch"><i></i></span></button></div>
    <div class="config-bottom"><span>${available ? `✧ &nbsp;${available} verified questions in this source` : 'ⓘ &nbsp;Official PDFs are available above; verified MCQs are still being prepared.'}</span><button class="button-primary start-button" data-action="start" ${available?'':'disabled title="No verified MCQs in this source yet."'}>${available ? 'Start practice' : 'No questions yet'} <b>→</b></button></div></div>`;
}
function quiz(){if(!state.quiz.length)return `<div class="empty-quiz"><button class="back-link" data-page="config">← &nbsp;Back to setup</button><div class="empty-illustration">✧</div><div class="eyebrow">YOUR PRACTICE SESSION</div><h1>Your questions deserve <em>good sources.</em></h1><p>There are no verified questions for this source yet. Add official question records to <strong>question-bank.js</strong>; the source cards and question counts update automatically.</p><div class="empty-actions"><button class="button-primary" data-page="reader" data-book="${esc(state.book&&state.book!=='all'?state.book:currentLevel().books[0])}">Read selected book in app ↗</button><button class="button-secondary" data-page="config">Choose another source</button></div><div class="source-request"><span>ⓘ</span><span>Pre-Test and Past Exam cards show zero until official papers have been added and questions verified.</span></div></div>`;const q=state.quiz[state.current],selected=state.answers[q.id];return `<div class="quiz-wrap"><div class="quiz-top"><button class="back-link" data-action="quitQuiz">× &nbsp;Exit practice</button><span>QUESTION ${state.current+1} OF ${state.quiz.length}</span></div><div class="quiz-progress"><i style="width:${((state.current+1)/state.quiz.length)*100}%"></i></div><div class="quiz-source">${sourceBadge(q)}</div><section class="quiz-card"><div class="eyebrow">${esc(q.difficulty||'practice').toUpperCase()} PRACTICE</div><h1>${esc(q.questionText)}</h1><div class="quiz-options">${q.options.map((o,i)=>`<button class="quiz-option ${selected===i?'picked':''}" data-answer="${i}"><span>${String.fromCharCode(65+i)}</span>${esc(o)}</button>`).join('')}</div><div class="quiz-controls"><button class="button-secondary" data-action="previous" ${state.current===0?'disabled':''}>← Previous</button><button class="bookmark-button ${state.bookmarks.includes(q.id)?'saved':''}" data-action="bookmark">${state.bookmarks.includes(q.id)?'▣ Saved':'♧ Flag for review'}</button>${state.current<state.quiz.length-1?`<button class="button-primary" data-action="next">Next →</button>`:`<button class="button-primary" data-action="submitQuiz">Finish practice</button>`}</div></section></div>`}
function results(){const correct=state.quiz.filter(q=>state.answers[q.id]===q.correctOptionIndex).length,missed=state.quiz.length-correct,pct=state.quiz.length?Math.round(correct/state.quiz.length*100):0;return `<div class="results-wrap"><div class="eyebrow">PRACTICE COMPLETE</div><h1>Every session is <em>progress.</em></h1><div class="result-hero"><div class="score-ring" style="--score:${pct}%"><div><strong>${pct}%</strong><small>YOUR SCORE</small></div></div><div class="result-stats"><span><b>${correct}/${state.quiz.length}</b> Correct</span><span><b>${missed}</b> To review</span><span><b>${state.quiz.length}</b> Questions</span></div></div><div class="results-actions"><button class="button-secondary" data-action="home">Return home</button><button class="button-primary" data-action="reviewAll">Review your answers →</button>${missed?`<button class="button-secondary" data-action="reviewMissed">Retake missed</button>`:''}</div>${bookBreakdown()}</div>`}
function bookBreakdown(){const grouped={};state.quiz.forEach(q=>{const key=q.bookTitle||'Other';grouped[key]??={total:0,correct:0};grouped[key].total++;if(state.answers[q.id]===q.correctOptionIndex)grouped[key].correct++});return `<section class="book-breakdown"><h2>By book</h2>${Object.entries(grouped).map(([book,s])=>`<div class="breakdown-row"><span>${esc(book)}</span><div class="progress-track"><i style="width:${Math.round(s.correct/s.total*100)}%"></i></div><b>${s.correct}/${s.total}</b></div>`).join('')}</section>`}
function review(){const all=state.reviewSet||state.quiz,list=all.filter(q=>state.filter==='incorrect'?state.answers[q.id]!==q.correctOptionIndex:state.filter==='correct'?state.answers[q.id]===q.correctOptionIndex:true);if(!all.length)return `<div class="empty-quiz"><button class="back-link" data-action="home">← &nbsp;Dashboard</button><div class="empty-illustration">♧</div><h1>A thoughtful second look</h1><p>Complete a practice session to see answer explanations and source references here.</p><button class="button-primary" data-page="config">Set up a practice →</button></div>`;return `<div class="review-wrap"><button class="back-link" data-page="results">← &nbsp;Results</button><div class="eyebrow">ANSWER REVIEW</div><h1>Learn from <em>every answer.</em></h1><div class="review-filters"><button class="${state.filter==='all'?'active':''}" data-filter="all">All (${all.length})</button><button class="${state.filter==='incorrect'?'active':''}" data-filter="incorrect">Incorrect (${all.filter(q=>state.answers[q.id]!==q.correctOptionIndex).length})</button><button class="${state.filter==='correct'?'active':''}" data-filter="correct">Correct (${all.filter(q=>state.answers[q.id]===q.correctOptionIndex).length})</button></div><div class="review-list">${list.map((q,i)=>{const answer=state.answers[q.id],correct=answer===q.correctOptionIndex,correctAnswer=q.options[q.correctOptionIndex];return `<article class="answer-card ${correct?'answer-correct':'answer-incorrect'}"><div class="answer-card-head"><span class="answer-number">QUESTION ${i+1}</span><span class="source-pill">${sourceBadge(q)}</span></div><h2>${esc(q.questionText)}</h2><div class="answer-options">${q.options.map((opt,n)=>`<div class="answer-option ${n===q.correctOptionIndex?'right-option':''} ${answer===n&&!correct?'wrong-option':''}"><span>${String.fromCharCode(65+n)}</span>${esc(opt)}${n===q.correctOptionIndex?'<b>✓</b>':answer===n?'<b>×</b>':''}</div>`).join('')}</div><section class="answer-explanation ${correct?'explanation-correct':'explanation-incorrect'}"><div class="explanation-label">${correct?'✓ Why your answer is correct':'↺ Learn from this answer'}</div>${!correct?`<p class="answer-contrast"><strong>You chose:</strong> ${esc(answer===undefined?'No option selected':q.options[answer])}<br><strong>Correct answer:</strong> ${esc(correctAnswer)}</p><p>Your choice does not match the cited answer for this incident. ${esc(q.answerExplanation||q.chapterSummary)}</p>`:`<p><strong>${esc(correctAnswer)}</strong> is supported by the source. ${esc(q.answerExplanation||q.chapterSummary)}</p>`}</section><div class="answer-foot"><span>${correct?'✓ Correct':'× Review this answer'}</span><button class="topic-button" data-review-topic="${esc(q.id)}">Explore topic &amp; source 📖</button></div></article>`}).join('')||'<p class="muted">No questions in this filter.</p>'}</div></div>`}
function drawer(){
  const q=state.drawer;if(!q)return '';
  const isPaper=q.sourceType!=='textbook',answer=state.answers[q.id],correct=answer===q.correctOptionIndex;
  return `<div class="drawer-scrim" data-action="closeDrawer"><aside class="review-drawer" data-drawer><button class="drawer-close" data-action="closeDrawer">×</button><div class="eyebrow">TOPIC DEEP DIVE</div><h2>${esc(q.chapterTitle||q.bookTitle)}</h2><span class="source-pill">${sourceBadge(q)}</span><p><strong>Source:</strong> ${esc(q.bookTitle)}${q.chapterNumber!==undefined?` · ${typeof q.chapterNumber==='number'?'Chapter':'Reference'} ${esc(q.chapterNumber)}`:''}</p><h3>What this question tests</h3><p>${esc(q.chapterSummary)}</p><section class="drawer-answer ${correct?'':'drawer-answer-wrong'}"><span>${correct?'✓ Your answer was right':'↺ Let’s correct the mix-up'}</span><p><strong>Your answer:</strong> ${esc(answer===undefined?'No option selected':q.options[answer])}</p><p><strong>Correct answer:</strong> ${esc(q.options[q.correctOptionIndex])}</p><h4>Why the correct answer fits</h4><p>${esc(q.answerExplanation||q.chapterSummary)} The cited source identifies <strong>${esc(q.options[q.correctOptionIndex])}</strong> for this question.</p>${!correct?`<p class="drawer-correction">Your selected option doesn’t match that source detail. Use the event or person named in the takeaway above to distinguish the correct choice.</p>`:''}</section><h3>${isPaper?'Official answer reference':'From the book'}</h3><blockquote>${esc(q.bookExcerpt)}</blockquote>${q.sourceUrl?`<a class="reader-status" href="${esc(q.sourceUrl)}" target="_blank" rel="noreferrer">Open official source ↗</a>`:''}<button class="button-primary" data-action="markReviewed">${state.reviewed.includes(q.id)?'Reviewed ✓':'Got it · Mark reviewed'}</button></aside></div>`
}
function levelModal(){return `<div class="modal-scrim" data-action="closeModal"><section class="level-modal"><button class="drawer-close" data-action="closeModal">×</button><div class="eyebrow">YOUR LEARNING SPACE</div><h2>Switch your exam level</h2><p>Your progress stays saved on this device.</p><div class="modal-levels">${levels.map(l=>`<button class="modal-level ${state.level===l.id?'selected':''}" data-level="${l.id}"><span>${l.icon}</span><strong>${l.name}</strong><span>${state.level===l.id?'✓':'→'}</span></button>`).join('')}</div></section></div>`}
function finishQuiz() {
  const correct = state.quiz.filter(question => state.answers[question.id] === question.correctOptionIndex).length;
  const missed = state.quiz.filter(question => state.answers[question.id] !== question.correctOptionIndex);
  const gameMissed = JSON.parse(localStorage.getItem('satsang-missed') || '[]')
    .filter(item => item.source === 'ravan-game' && !missed.some(question => question.id === (item.question || item).id));
  localStorage.setItem('satsang-answered', String(Number(localStorage.getItem('satsang-answered') || 0) + state.quiz.length));
  localStorage.setItem('satsang-accuracy', String(Math.round(correct / state.quiz.length * 100)));
  localStorage.setItem('satsang-missed', JSON.stringify([
    ...missed.map(question => ({ question, answer: state.answers[question.id] })),
    ...gameMissed
  ]));
  const level = currentLevel().id;
  const answers = state.quiz.filter(question => Number.isInteger(state.answers[question.id]))
    .map(question => ({ questionId: question.id, correct: state.answers[question.id] === question.correctOptionIndex }));
  void studyProgress.record(level, answers).catch(() => { failedProgressWrites.add(level); });
  state.page = 'results';
  render();
}
function navigateStudyPage(control) {
  const from = state.page;
  const to = control.dataset.page;
  if (control.dataset.book) {
    state.book = control.dataset.book;
    if (to === 'config') state.source = 'book';
  }
  state.page = to;
  render();
  if (to === 'library' || to === 'reader' || from === 'reader') {
    window.scrollTo(0, 0);
    if (to === 'library' && from === 'reader') {
      const bookButton = Array.from(document.querySelectorAll('[data-read]'))
        .find(button => button.dataset.read === state.book);
      if (bookButton) {
        bookButton.focus();
        return;
      }
    }
    $('.main-area').focus({ preventScroll: true });
  }
}

function bind(){document.querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>{state.level=el.dataset.level;state.source='everything';state.book=null;state.paperId=null;localStorage.setItem('satsang-level',state.level);openDashboard()});document.querySelectorAll('[data-page]').forEach(el=>el.onclick=()=>navigateStudyPage(el));document.querySelectorAll('[data-read]').forEach(el=>el.onclick=()=>{state.book=el.dataset.read;state.page='reader';render();window.scrollTo(0,0);$('.main-area').focus({preventScroll:true})});document.querySelectorAll('[data-paper]').forEach(el=>el.onclick=()=>{state.paperId=el.dataset.paper;state.page='paper-reader';render()});document.querySelectorAll('[data-source]').forEach(el=>el.onclick=()=>{state.source=el.dataset.source;if(el.dataset.book)state.book=el.dataset.book;render()});document.querySelectorAll('[data-filter]').forEach(el=>el.onclick=()=>{state.filter=el.dataset.filter;render()});document.querySelectorAll('[data-answer]').forEach(el=>el.onclick=()=>{const q=state.quiz[state.current];state.answers[q.id]=Number(el.dataset.answer);render()});document.querySelectorAll('[data-review-topic]').forEach(el=>el.onclick=()=>{state.reviewScroll=window.scrollY;state.drawer=(state.reviewSet||state.quiz).find(q=>q.id===el.dataset.reviewTopic);render();window.scrollTo(0,state.reviewScroll||0)});document.querySelectorAll('[data-difficulty]').forEach(el=>el.onclick=()=>{state.difficulty=el.dataset.difficulty;render()});document.querySelectorAll('[data-question-count]').forEach(el=>el.oninput=()=>{state.questionTotal=Number(el.value);localStorage.setItem('satsang-question-total',String(state.questionTotal));const output=$('#question-count-output');if(output)output.value=String(state.questionTotal)});document.querySelectorAll('[data-action]').forEach(el=>el.onclick=e=>{e.stopPropagation();const a=el.dataset.action;if(a==='home')openDashboard();if(a==='theme'){const restoreFocus=document.activeElement===el;state.dark=!state.dark;localStorage.setItem('satsang-dark',state.dark);render();if(restoreFocus)$('[data-action=theme]').focus({preventScroll:true})}if(a==='levels'){state.modal=true;render()}if(a==='timer'){state.timed=!state.timed;render()}if(a==='start'){state.quiz=selectPracticeQuestions();state.answers={};state.bookmarks=[];state.current=0;state.reviewSet=null;state.page='quiz';render()}if(a==='missed'){const saved=JSON.parse(localStorage.getItem('satsang-missed')||'[]');state.reviewSet=saved.map(x=>x.question||x);state.answers=Object.fromEntries(saved.map(x=>[(x.question||x).id,x.answer]));state.filter='incorrect';state.page='review';render()}if(a==='previous'){state.current=Math.max(0,state.current-1);render()}if(a==='next'){state.current=Math.min(state.quiz.length-1,state.current+1);render()}if(a==='bookmark'){const id=state.quiz[state.current].id;state.bookmarks=state.bookmarks.includes(id)?state.bookmarks.filter(x=>x!==id):[...state.bookmarks,id];render()}if(a==='submitQuiz')finishQuiz();if(a==='reviewAll'){state.reviewSet=null;state.filter='all';state.page='review';render()}if(a==='reviewMissed'){const missed=state.quiz.filter(q=>state.answers[q.id]!==q.correctOptionIndex);state.quiz=missed;state.answers={};state.current=0;state.page='quiz';render()}if(a==='quitQuiz'){state.page='config';render()}if(a==='markReviewed'){const id=state.drawer.id;if(!state.reviewed.includes(id))state.reviewed.push(id);state.drawer=null;render();window.scrollTo(0,state.reviewScroll||0)}if(a==='closeModal'){state.modal=false;render()}if(a==='closeDrawer'){state.drawer=null;render();window.scrollTo(0,state.reviewScroll||0)}});document.onkeydown=e=>{if(state.page!=='quiz'||!state.quiz.length)return;const key=e.key.toLowerCase();if(['1','2','3','4'].includes(key)){state.answers[state.quiz[state.current].id]=Number(key)-1;render()}else if(key==='arrowleft'){state.current=Math.max(0,state.current-1);render()}else if(key==='arrowright'){state.current=Math.min(state.quiz.length-1,state.current+1);render()}};}
render();

window.addEventListener('online', () => {
  if (state.page === 'home') void refreshDashboardProgress();
  else void studyProgress.sync().catch(() => {});
});
void studyProgress.sync().catch(() => {});
