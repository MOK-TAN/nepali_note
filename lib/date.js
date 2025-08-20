// import { BSToAD, ADToBS } from 'bikram-sambat-js';

// export function getNepaliDateEnglish() {
//   const today = new Date();
//   const gregorianDate = today.toISOString().split('T')[0]; // Convert to 'YYYY-MM-DD' format
//   const nepDate = ADToBS(gregorianDate);

//   console.log(nepDate);

//   const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//   const monthNames = [
//     'Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'
//   ];

//   const dayOfWeek = dayNames[today.getDay()];
//   const day = nepDate.split('-')[2];
//   const month = monthNames[parseInt(nepDate.split('-')[1], 10) - 1];
//   const year = nepDate.split('-')[0];

//   return `${day} ${month} ${year} ${dayOfWeek}`;
// }

import { BSToAD, ADToBS } from 'bikram-sambat-js';

export function getNepaliDateEnglish() {
  // Create a Date object for current time
  const today = new Date();
  
  // Adjust to Nepal time (UTC+5:45)
  const nepalOffset = 5.75 * 60 * 60 * 1000; // Nepal offset in milliseconds (5 hours 45 minutes)
  const utc = today.getTime() + (today.getTimezoneOffset() * 60 * 1000);
  const nepalTime = new Date(utc + nepalOffset);
  
  // Set time to start of the day (00:00:00) to avoid date boundary issues
  nepalTime.setHours(0, 0, 0, 0);
  
  // Convert to 'YYYY-MM-DD' format for ADToBS conversion
  const gregorianDate = nepalTime.toISOString().split('T')[0];
  const nepDate = ADToBS(gregorianDate);

  console.log(nepDate); // Should show 2082-04-29 for August 14, 2025

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNames = [
    'Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'
  ];

  const dayOfWeek = dayNames[nepalTime.getDay()];
  const day = nepDate.split('-')[2];
  const month = monthNames[parseInt(nepDate.split('-')[1], 10) - 1];
  const year = nepDate.split('-')[0];

  return `${day} ${month} ${year} ${dayOfWeek}`;
}

