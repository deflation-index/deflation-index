// Figures and phrases that must not appear as *current* copy on the built
// site. Historical mentions belong in CHANGELOG.md only.
// 99.974 (the no-DF sensitivity) is allowed; 99.97 as a headline is not.
'use strict';
module.exports = [
  { name: 'headline −99.97', re: /99\.97(?!4)/ },
  { name: 'old no-DF copy −99.98 / −99.97', re: /99\.98% \(published: −99\.97/ },
  { name: 'CPI rose 150%', re: /rose 150%/i },
  { name: 'CPI +150%', re: /\+150%/ },
  { name: 'CPI 150.10', re: /150\.10/ },
  { name: 'CPI 250.10', re: /250\.10/ },
  { name: 'old M2 575.69', re: /575\.69/ },
  { name: 'old M2 +576%', re: /\+576%/ },
  { name: '9 million computing', re: /9 million/i },
  { name: 'nine-million-fold', re: /nine-million/i },
  { name: 'million-fold', re: /million-fold/i },
  { name: 'steepest in economic history', re: /steepest in economic history/i },
  { name: 'batteries −90.7%', re: /[-−]90\.7%/ },
  { name: 'battery $1,160 as 2010 nominal', re: /\$1,160 per kWh in 2010/ },
  { name: '3¢ without the decimal', re: /(?<!\d\.)3¢/ },
  { name: 'freeze: no further updates', re: /no further updates planned/i },
  { name: 'freeze: complete through 2025 banner', re: /COMPLETE THROUGH 2025/i },
  { name: 'freeze: no further updates planned banner', re: /NO FURTHER UPDATES/i },
  { name: 'site release v4.1.0', re: /site release v4\.1\.0/ },
  { name: 'footer v4.1.0', re: /v4\.1\.0\s*·/ },
  { name: 'caption Deflation Index v4.0', re: /Deflation Index v4\.0(?!\.\d)/ },
  { name: 'interim 1.2 million like-for-like', re: /1\.2 million/i },
];
