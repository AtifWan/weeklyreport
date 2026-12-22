/*
  Reviews & Trends — data module, keyed by report number.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};

  window.DASHBOARD_DATA.reviews = {
    36: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1203, rolling20Avg: 4.45, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 371, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 235, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Hilda Viljoen', reviewerMeta: '9 reviews', rating: 4, when: '2 hours ago', isNew: true, text: 'Got a flue shot and COVID booster. Easy to book, great parking, friendly staff.' },
        { author: 'Duane Harrison', reviewerMeta: '12 reviews · 3 photos', rating: 4, when: '19 hours ago', isNew: true, text: "Dr Raymond Liu is a fantastic doctor, always willing to help. Easy to talk to and extremely knowledgeable. He's worth 5 stars. I just wish it was easier to get through on phone sometimes. As it seems like you wait forever for the phone to be picked up sometimes." },
        { author: 'Susan Holt', reviewerMeta: '3 reviews', rating: 5, when: 'Edited 20 hours ago', isNew: true, text: 'Very well organised team. Staff pleasant and efficient. Dr Muir compassionate and committed.', ownerReply: 'Thanks Susan' },
        { author: 'Liz Challis', reviewerMeta: '3 reviews', rating: 5, when: 'a day ago', isNew: true, text: null },
        { author: 'Susan Edmunds', reviewerMeta: '1 review', rating: 5, when: '3 days ago', isNew: true, text: null },
        { author: 'Henry Hilhorst', reviewerMeta: '2 reviews', rating: 5, when: '6 days ago', isNew: true, text: null, ownerReply: "Thanks for the 5 stars Henry! Stoked to know we're providing you the best care." },
        { author: 'Tanya Hoare', reviewerMeta: '1 review', rating: 5, when: '20 hours ago', isNew: true, text: 'I had my first appointment with my Dr after leaving my previous Dr of 30 years. She was very thorough, friendly and on time.' },
        { author: 'Sarah Hodge', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: null },
      ],
      documentAudit: {
        labels: [
          'R20 (13 Jan)', 'R21 (20 Jan)', 'R22 (27 Jan)', 'R23 (3 Feb)', 'R24 (10 Feb)',
          'R25 (17 Feb)', 'R26 (24 Feb)', 'R27 (3 Mar)', 'R28 (11 Mar)', 'R29 (17 Mar)',
          'R30 (27 Mar)', 'R31 (1 Apr)', 'R32 (9 Apr)', 'R33 (14 Apr)', 'R34 (21 Apr)',
          'R35 (29 Apr)', 'R36 (6 May)',
        ],
        values: [569, 699, 610, 717, 829, 882, 769, 840, 593, 747, 805, 756, 490, 680, 688, 598, 718],
        note: null,
      },
    },

    38: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1211, rolling20Avg: 4.65, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 372, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 235, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Colleen White', reviewerMeta: '1 review', rating: 5, when: '17 hours ago', isNew: true, text: null },
        { author: 'Elaine Lui', reviewerMeta: '4 reviews · 3 photos', rating: 5, when: '23 hours ago', isNew: true, text: null },
        // The owner reply here is printed "5 years ago" even though the
        // review itself reads "Edited a day ago" — the review is an old
        // one just recently edited, with its original reply timestamp
        // still attached. Transcribed as printed.
        { author: 'Virginia Dixon', reviewerMeta: '1 review', rating: 5, when: 'Edited a day ago', isNew: false, text: null, ownerReply: 'Thanks Virginia' },
      ],
      documentAudit: {
        labels: [
          'R20 (13 Jan)', 'R21 (20 Jan)', 'R22 (27 Jan)', 'R23 (3 Feb)', 'R24 (10 Feb)',
          'R25 (17 Feb)', 'R26 (24 Feb)', 'R27 (3 Mar)', 'R28 (11 Mar)', 'R29 (17 Mar)',
          'R30 (27 Mar)', 'R31 (1 Apr)', 'R32 (9 Apr)', 'R33 (14 Apr)', 'R34 (21 Apr)',
          'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)',
        ],
        values: [569, 699, 610, 717, 829, 882, 769, 840, 593, 747, 805, 756, 490, 680, 688, 598, 718, 596, 612],
        note: null,
      },
    },

    39: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1212, rolling20Avg: 4.9, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 374, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 235, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Damian Jenkins', reviewerMeta: null, rating: 5, when: '5 days ago', isNew: true, text: null },
        { author: 'Maree Heaume', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: 'The nurse was lovely, and very caring', ownerReply: 'Thanks for that swell feedback for our nurse Maree. So grateful that you took your time to give us a review. :)' },
        { author: 'Jacqueline Mather', reviewerMeta: null, rating: 5, when: '3 days ago', isNew: true, text: null },
        { author: 'Huanan Yang', reviewerMeta: '6 reviews · 1 photo', rating: 4, when: '4 days ago', isNew: true, text: null },
      ],
      documentAudit: {
        labels: [
          'R21 (20 Jan)', 'R22 (27 Jan)', 'R23 (3 Feb)', 'R24 (10 Feb)', 'R25 (17 Feb)',
          'R26 (24 Feb)', 'R27 (3 Mar)', 'R28 (11 Mar)', 'R29 (17 Mar)', 'R30 (27 Mar)',
          'R31 (1 Apr)', 'R32 (9 Apr)', 'R33 (14 Apr)', 'R34 (21 Apr)', 'R35 (29 Apr)',
          'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)',
        ],
        values: [699, 610, 717, 829, 882, 769, 840, 593, 747, 805, 756, 490, 680, 688, 598, 718, 596, 612, 709],
        note: null,
      },
    },

    41: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1221, rolling20Avg: 4.95, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 379, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 235, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Jayshree k', reviewerMeta: 'Local Guide · 16 reviews · 7 photos', rating: 5, when: 'Edited 2 days ago', isNew: false, text: 'I have always had a good experience with Dr. Ranasinghe, over the several years in his care, he’s been incredibly knowledgeable and supportive.\n0 stars for the reception/ office staff \u{1F621} , so many unresolved queries.' },
        { author: 'Gabriel Anderson', reviewerMeta: null, rating: 4, when: '2 days ago', isNew: true, text: null },
        { author: 'Dianne Dunn', reviewerMeta: '6 reviews · 7 photos', rating: 5, when: '3 days ago', isNew: true, text: null },
        { author: 'Markus Hegland', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'Natasha Svilicich', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: 'It took me for such a long time for find a good doctor, I have been with my doctor for 6 years I am so grateful to have him the admin are always lovely and do there best to support where they can!!! … More' },
        { author: 'Rhonda porter', reviewerMeta: '4 reviews', rating: 5, when: 'Edited 6 days ago', isNew: false, text: "Didn't have to wait. Dr Ray Liu puts you at ease and is personable, thorough, efficient and explains clearly and comprehensively. Certainly one of the best doctors I've come across for quite some time." },
        { author: 'Julie Brigden', reviewerMeta: 'Local Guide · 15 reviews', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'Joseph J Ellis', reviewerMeta: 'Local Guide · 39 reviews · 19 photos', rating: 5, when: '4 hours ago', isNew: true, text: 'I have been a patient at MyGP@Denman since 2018, and in my experience it is the best medical practice in Canberra. … More' },
        { author: 'Melanie Cook', reviewerMeta: '7 reviews', rating: 5, when: 'Edited a week ago', isNew: false, text: 'Dr Mel Deery is an exceptional GP. My family and I have been seeing for for over 10 years. Mel consistently shows genuine care, compassion and understanding, and always goes above and beyond to make sure her patients are well looked after. … More' },
      ],
      documentAudit: {
        labels: [
          'R23 (3 Feb)', 'R24 (10 Feb)', 'R25 (17 Feb)', 'R26 (24 Feb)', 'R27 (3 Mar)',
          'R28 (11 Mar)', 'R29 (17 Mar)', 'R30 (27 Mar)', 'R31 (1 Apr)', 'R32 (9 Apr)',
          'R33 (14 Apr)', 'R34 (21 Apr)', 'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)',
          'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)',
        ],
        values: [717, 829, 882, 769, 840, 593, 747, 805, 756, 490, 680, 688, 598, 718, 596, 612, 709, 617, 783],
        note: null,
      },
    },

    42: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1226, rolling20Avg: 4.95, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 384, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 235, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Jayshree k', reviewerMeta: 'Local Guide · 16 reviews · 7 photos', rating: 5, when: 'Edited just now', isNew: false, text: 'I have always had a good experience with Dr. Ranasinghe, over the several years in his care, he’s been incredibly knowledgeable and supportive.\n0 stars for the reception/ office staff \u{1F621} , so many unresolved queries, and staff … More', ownerReply: 'Hi Jayshree, thank you for the kind words about Dr Ranasinghe, we’ll make sure he hears them! We’re sorry to hear your experience with our reception team hasn’t matched that standard. Unresolved queries are something we take seriously and we’d really like to make it right. Please reach out to us at https://yourgp.group/contact-us and someone will follow up with you directly.' },
        { author: 'Marisa', reviewerMeta: '6 reviews', rating: 5, when: 'Edited 2 days ago', isNew: false, text: null, ownerReply: 'Thanks Marisa for the 5 stars yet again! :)' },
        { author: 'Natasha Neill', reviewerMeta: '3 reviews', rating: 5, when: '5 days ago', isNew: true, text: "Exceptional service . So caring and reassuring for Senior Women's Health" },
        { author: 'Juliet Reeve', reviewerMeta: '7 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'Have always had great experiences with YourGP@Crace, both with the admin and the medical staff. The premises are easy to find, easy to park (and lots of parking), pleasant waiting areas, and doctors who take good care of me.', ownerReply: 'Hi Juliet, always lovely to hear from a familiar face! So glad the whole experience continues to hit the mark, from parking through to care. Thank you for the kind words.' },
        { author: 'Lozpeter Jonesbickerton', reviewerMeta: 'Local Guide · 27 reviews · 5 photos', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'David Ferguson', reviewerMeta: '6 reviews', rating: 5, when: '6 days ago', isNew: true, text: 'Great service, happy and helpful staff made my visit fantastic.', ownerReply: 'Hi David, thank you for the lovely words! So glad the team made your visit a great one.' },
        { author: 'Alex garnock', reviewerMeta: '2 reviews', rating: 4, when: '6 days ago', isNew: true, text: null },
        { author: 'Indiana van Arkel', reviewerMeta: '5 reviews', rating: 5, when: '2 days ago', isNew: true, text: 'Thank you to Deb, the phlebotomist, for being the most kind, compassionate, and patient healthcare provider I have ever encountered. I have had my fair share of bad experiences with blood tests (horrible phobia that has always resulted in … More', ownerReply: 'Hi Indiana, what a wonderful thing to share! We’ll make sure Deb hears this - she will be so touched. Thank you for taking the time to write something so heartfelt. \u{1F60A}' },
        { author: 'Russ Thomas', reviewerMeta: 'Local Guide · 312 reviews · 147 photos', rating: 5, when: '2 days ago', isNew: true, text: null },
        { author: 'Pauline Wine', reviewerMeta: '5 reviews', rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 stars Pauline! Much appreciated :D' },
        { author: 'Francis Xavier', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: 'Compassion and understanding' },
        { author: 'Jane Harding', reviewerMeta: '2 reviews', rating: 5, when: '6 days ago', isNew: true, text: null },
      ],
      documentAudit: {
        labels: [
          'R24 (10 Feb)', 'R25 (17 Feb)', 'R26 (24 Feb)', 'R27 (3 Mar)', 'R28 (11 Mar)',
          'R29 (17 Mar)', 'R30 (27 Mar)', 'R31 (1 Apr)', 'R32 (9 Apr)', 'R33 (14 Apr)',
          'R34 (21 Apr)', 'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)',
          'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)',
        ],
        values: [829, 882, 769, 840, 593, 747, 805, 756, 490, 680, 688, 598, 718, 596, 612, 709, 617, 783, 835],
        note: null,
      },
    },

    43: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1232, rolling20Avg: 4.75, trend: 'decreased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 384, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 235, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Joe Smith', reviewerMeta: '1 review', rating: 5, when: '19 hours ago', isNew: true, text: null },
        { author: 'John Carlson', reviewerMeta: '12 reviews', rating: 5, when: 'a day ago', isNew: true, text: 'An outstanding practice - professional and caring doctors and nursing staff, friendly and helpful front desk. Highly recommended.' },
        { author: 'Brendan Vernon', reviewerMeta: '6 reviews', rating: 5, when: '3 days ago', isNew: true, text: "Good and doc in a hurry so neglected to look completely at my diagram of skin cancer concerns so missed one in the rush. I dont wish to go back for $180 for one lesion??" },
        { author: 'Tony Commons', reviewerMeta: '4 reviews · 4 photos', rating: 5, when: '3 days ago', isNew: true, text: "Efficient & friendly service. Couldn't ask for more!" },
        { author: 'Keith hodgins', reviewerMeta: '7 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'I was extremely impressed with the service provided by Doctor John. He gave me a thorough skin check in a professional manner.' },
        { author: 'murmur', reviewerMeta: '1 review', rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars murmur! Cheers!' },
        { author: 'Denise Penfold', reviewerMeta: '10 reviews', rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: "Thanks for the 5 stars Denise! Really happy to know we're on the right track. :)" },
        { author: 'Hue Man', reviewerMeta: 'Local Guide · 32 reviews · 18 photos', rating: 1, when: 'Edited 4 days ago', isNew: false, text: "Steer away. This place is a business that has one priority and that is suck every dollar out of you. It's certainly not operating in the best interest of a patient. It is not patient-centered, or close to compassionate care it's purely operating to get as much $ out of you." },
        { author: 'Jayshree k', reviewerMeta: 'Local Guide · 17 reviews · 7 photos', rating: 5, when: 'Edited 5 days ago', isNew: false, text: 'I have always had a good experience with Dr. Ranasinghe, over the several years in his care, he’s been incredibly knowledgeable and supportive.\n0 stars for the reception/ office staff \u{1F621} , so many unresolved queries, called numerous times and staff have no idea. Called Medicare to be advised the reception team have sent unpaid to Medicare, when I paid \u{1F621} .Medicare have advised i have to wait for a letter, and go back to the GP to get a refund!!!\nTime to change to another GP…..' },
        { author: 'Laurelle Vingoe', reviewerMeta: '7 reviews · 5 photos', rating: 5, when: 'Edited 3 days ago', isNew: true, text: 'The best GP surgery in Canberra - everyone is a delight and goes out of their way to try and make life easier. Dr Iannelli, in particular, is a breath of fresh air, after many years of doctors not really listening to me, or not remembering who I am.' },
      ],
      documentAudit: {
        labels: [
          'R25 (17 Feb)', 'R26 (24 Feb)', 'R27 (3 Mar)', 'R28 (11 Mar)', 'R29 (17 Mar)',
          'R30 (27 Mar)', 'R31 (1 Apr)', 'R32 (9 Apr)', 'R33 (14 Apr)', 'R34 (21 Apr)',
          'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)',
          'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)', 'R43 (23 Jun)',
        ],
        values: [882, 769, 840, 593, 747, 805, 756, 490, 680, 688, 598, 718, 596, 612, 709, 617, 783, 835, 778],
        note: null,
      },
    },

    44: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1239, rolling20Avg: 4.75, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 385, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 235, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Gabrielle Adamow', reviewerMeta: '4 reviews', rating: 5, when: 'Edited an hour ago', isNew: false, text: null, ownerReply: 'Thanks for the 5 stars again Gabrielle! :D Appreciate~' },
        { author: 'Christopher Wall', reviewerMeta: 'Local Guide · 8 reviews · 16 photos', rating: 5, when: '2 hours ago', isNew: true, text: 'This is my second appointment with Dr Krystel Chin and I have found both the practice and Dr Chin to be excellent in all respects giving you the time you need to discuss your medical issues. Highly Professional and empathetic also describes my initial experiences.' },
        { author: 'David Jones', reviewerMeta: 'Local Guide · 19 reviews · 1 photo', rating: 5, when: 'Edited a day ago', isNew: false, text: "Excellent experience with Dr Chan\nRunning a little late but that's standard for doctors these days", ownerReply: 'Hi David, thank you for the understanding on timing, and so glad Dr Chan still made it an excellent experience! We’ll pass your kind words on to him. \u{1F60A}\u{1F499}' },
        { author: 'Wesley Kilham', reviewerMeta: 'Local Guide · 18 reviews · 8 photos', rating: 4, when: '3 days ago', isNew: true, text: "On time, friendly and competent. You don't need more than that." },
        { author: "Jake O'Mally", reviewerMeta: null, rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 stars Jake!' },
        { author: 'Sali Barilla', reviewerMeta: '2 reviews · 4 photos', rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: 'Thank you for the 5 stars Sali! :D' },
        { author: 'shavaiz pervaiz', reviewerMeta: '3 reviews · 1 photo', rating: 5, when: '6 days ago', isNew: true, text: null, ownerReply: 'Hi Shavaiz! Thanks for the 5 stars. Cheers!' },
        { author: 'Julie', reviewerMeta: '10 reviews · 6 photos', rating: 5, when: '6 days ago', isNew: true, text: 'Dr Kean (Dr in training) was highly professional, confident and knowledgeable. I felt very comfortable in her care.' },
        { author: 'Wally Bish', reviewerMeta: '2 reviews', rating: 5, when: '6 days ago', isNew: true, text: 'My experience with both the Nurse and Doctor were at their usual exceptional standard.' },
        { author: 'Andrew Brown', reviewerMeta: '8 reviews · 6 photos', rating: 5, when: '4 days ago', isNew: true, text: 'Always a good experience, staff are great!', ownerReply: 'Thanks for the wonderful rating and review Andrew! Much appreciated :)' },
        { author: 'Francis Xavier', reviewerMeta: '1 review', rating: 5, when: 'Edited 5 days ago', isNew: true, text: 'Compassionate and understanding. Dr Hayden Henry goes above and beyond for his patients.' },
        { author: 'Lael Burke', reviewerMeta: '2 reviews', rating: 5, when: '5 days ago', isNew: true, text: "Always the best experience when I'm there. Super friendly staff with great memory. All the staff there are awesome and welcoming." },
      ],
      documentAudit: {
        labels: [
          'R26 (24 Feb)', 'R27 (3 Mar)', 'R28 (11 Mar)', 'R29 (17 Mar)', 'R30 (27 Mar)',
          'R31 (1 Apr)', 'R32 (9 Apr)', 'R33 (14 Apr)', 'R34 (21 Apr)', 'R35 (29 Apr)',
          'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)',
          'R41 (10 Jun)', 'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)',
        ],
        values: [769, 840, 593, 747, 805, 756, 490, 680, 688, 598, 718, 596, 612, 709, 617, 783, 835, 778, 683],
        note: null,
      },
    },

    45: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1241, rolling20Avg: 4.55, trend: 'decreased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 386, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 235, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Ladina Castle', reviewerMeta: null, rating: 5, when: 'a day ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars Ladina! Cheers!' },
        { author: 'John Polak', reviewerMeta: '3 reviews', rating: 1, when: '6 days ago', isNew: true, text: 'Not good today, 70 minute wait.' },
        { author: 'Kristen Kyle', reviewerMeta: 'Local Guide · 27 reviews · 3 photos', rating: 5, when: 'Edited a day ago', isNew: false, text: "Consistently amazing! I would highly recommend YourGP@Denman. I try to make my appointments with Dr Maria Ianelli (who is truly lovely) but it is not always possible. However, of the other doctors I have seen, they are equally as great and true professionals in their field. If you're looking for a change, this practice is it!", ownerReply: 'Hi Kristen, “consistently amazing” is exactly what we strive for! So glad Dr Iannelli and the wider Denman team continue to look after you so well. Thank you for the lovely recommendation. \u{1F60A}' },
        { author: 'Adam Wenck', reviewerMeta: '4 reviews', rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 stars Adam! Appreciate :D' },
      ],
      documentAudit: {
        labels: [
          'R27 (3 Mar)', 'R28 (11 Mar)', 'R29 (17 Mar)', 'R30 (27 Mar)', 'R31 (1 Apr)',
          'R32 (9 Apr)', 'R33 (14 Apr)', 'R34 (21 Apr)', 'R35 (29 Apr)', 'R36 (6 May)',
          'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)',
          'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)',
        ],
        values: [840, 593, 747, 805, 756, 490, 680, 688, 598, 718, 596, 612, 709, 617, 783, 835, 778, 683, 669],
        note: null,
      },
    },

    46: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1242, rolling20Avg: 4.55, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 386, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 235, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Natasha Svilicich', reviewerMeta: '1 review', rating: 5, when: 'Edited 3 days ago', isNew: false, text: 'It took me for such a long time for find a good doctor, I have been with my doctor for 6 years I am so grateful to have him the admin are always lovely and do there best to support where they can!!!\n\nDr Sheahan you are hands down the best Doctor!!!I’ve yet to see better.' },
        { author: 'Margaret Van Aken', reviewerMeta: '4 reviews', rating: 4, when: 'Edited 3 days ago', isNew: false, text: 'Always pleasant reception, and Dr Ian Chan an excellent Doctor and meticulous in skin checks.\nI have been a patient for a number of years now, and always satified!' },
        { author: 'Sue Pring-Shambler', reviewerMeta: '1 review', rating: 2, when: '5 days ago', isNew: true, text: 'It is so hard to get to see my GP, as some medical issues are not programmed' },
      ],
      documentAudit: {
        labels: [
          'R28 (11 Mar)', 'R29 (17 Mar)', 'R30 (27 Mar)', 'R31 (1 Apr)', 'R32 (9 Apr)',
          'R33 (14 Apr)', 'R34 (21 Apr)', 'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)',
          'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)',
          'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)',
        ],
        values: [593, 747, 805, 756, 490, 680, 688, 598, 718, 596, 612, 709, 617, 783, 835, 778, 683, 669, 719],
        note: null,
      },
    },

    47: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1243, rolling20Avg: 4.55, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 388, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Darryl -', reviewerMeta: '4 reviews', rating: 5, when: '22 hours ago', isNew: true, text: null },
        { author: 'Shirley Tonkin', reviewerMeta: 'Local Guide · 11 reviews · 3 photos', rating: 5, when: 'Edited 3 days ago', isNew: false, text: 'Great service today', ownerReply: 'Hi Shirley, thank you, glad to hear it! \u{1F60A}\u{1F499}' },
        { author: 'Alli Duncan', reviewerMeta: '2 reviews', rating: 5, when: 'Edited 3 days ago', isNew: false, text: 'Our nurses were efficient, professional and friendly. They have us plenty of information. All the receptionists we spoke with were incredibly helpful and a total pleasure. I would highly recommend getting vaccinated at YourGP@ Crace.' },
        { author: 'Lynne McWilliam', reviewerMeta: '1 review', rating: 5, when: 'Edited 5 days ago', isNew: false, text: 'The clinic supports urgent appointments easing patient distress.\nPersonal medical issues are well managed and all concerns addressed by the doctors. … More' },
        { author: 'Dave Lazzari', reviewerMeta: 'Local Guide · 25 reviews · 9 photos', rating: 5, when: 'Edited 23 hours ago', isNew: false, text: 'Highly professional, caring, cheerful and friendly medical staff, both doctors and nurses. The support staff are excellent similar attributes to the medicos, patient conscientious, and very friendly. Highly recommended.' },
        { author: 'Jeremy “JJ” Jensen', reviewerMeta: '5 reviews', rating: 5, when: '3 days ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 stars JJ! :)' },
        { author: 'Alan Roberts', reviewerMeta: null, rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: 'Thank you for the 5 star rating Alan!' },
        { author: 'Helen Roberts', reviewerMeta: '5 reviews', rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 stars Helen! Thank you :D' },
        { author: 'Alan Roberts', reviewerMeta: null, rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars Alan! Much appreciate~ :)' },
      ],
      documentAudit: {
        labels: [
          'R29 (17 Mar)', 'R30 (27 Mar)', 'R31 (1 Apr)', 'R32 (9 Apr)', 'R33 (14 Apr)',
          'R34 (21 Apr)', 'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)',
          'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)', 'R43 (23 Jun)',
          'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
        ],
        values: [747, 805, 756, 490, 680, 688, 598, 718, 596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655],
        note: null,
      },
    },

    48: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1252, rolling20Avg: 4.6, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 391, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Todd Alexander', reviewerMeta: '4 reviews', rating: 5, when: '11 hours ago', isNew: true, text: 'Exceptional experience from start to finish. Highly recommend.', ownerReply: 'Hi Todd, thank you so much! Really glad the whole experience hit the mark.' },
        { author: 'Libby Smith', reviewerMeta: 'Local Guide · 21 reviews · 6 photos', rating: 5, when: 'a day ago', isNew: true, text: null },
        { author: 'Cass Price', reviewerMeta: 'Local Guide · 11 reviews', rating: 5, when: '3 days ago', isNew: true, text: "Dr Penny Gosling gets 5 stars every time. She is a lovely down to earth dr who is so easy to talk to. Her available times work well with life and she's great at explaining what's going on, What to expect or why something is happening. I can't recommend her highly enough.", ownerReply: "Hi Cass, what a lovely review for Dr Gosling! We'll make sure she hears every word of this. So glad she's been such a great fit for you." },
        { author: 'Ross Bowden', reviewerMeta: '3 reviews', rating: 5, when: '3 days ago', isNew: true, text: null },
        { author: 'Biccus Diccus', reviewerMeta: '11 reviews · 1 photo', rating: 5, when: '4 days ago', isNew: true, text: 'I have been seeing Dr Sheahan Ranasinghe for about 10 years now. I have followed him from practice to practice. Just like a good tradesperson or mechanic you find a good one you stick to them. So in the terms of a GP I think Dr Ranasinghe … More' },
        { author: 'harvey conroy', reviewerMeta: '2 reviews', rating: 5, when: '4 days ago', isNew: true, text: null },
        { author: 'Kylie Reynolds', reviewerMeta: null, rating: 5, when: '4 days ago', isNew: true, text: null },
        { author: 'Denis Roberts', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: null, ownerReply: 'Appreciate the 5 stars Denis!' },
        { author: 'Krissan Pattugalan', reviewerMeta: 'Local Guide · 142 reviews · 432 photos', rating: 5, when: '6 days ago', isNew: true, text: 'Great doctor and nice clean spacious facility.' },
        { author: 'Megan Taylor', reviewerMeta: null, rating: 5, when: '2 hours ago', isNew: true, text: 'Love dr Iannelli !! So kind and caring and flexible.', ownerReply: 'Hi Megan, we’ll make sure Dr Iannelli hears this! So glad she continues to look after you so well.' },
        { author: 'Denis Roberts', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'Holly Sargent', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: 'Dr Mel Deery provides excellent care and the reception staff are always helpful!' },
      ],
      documentAudit: {
        labels: [
          'R30 (27 Mar)', 'R31 (1 Apr)', 'R32 (9 Apr)', 'R33 (14 Apr)', 'R34 (21 Apr)',
          'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)',
          'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)',
          'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)', 'R48 (28 Jul)',
        ],
        values: [805, 756, 490, 680, 688, 598, 718, 596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 877],
        note: null,
      },
    },

    49: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1260, rolling20Avg: 4.6, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 391, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Kay & Ken Dal Broi', reviewerMeta: '3 reviews', rating: 5, when: 'an hour ago', isNew: true, text: null },
        { author: 'Helena Norback', reviewerMeta: '8 reviews', rating: 5, when: '2 hours ago', isNew: true, text: 'Quick, efficient and Dr Kristy Muir was lovely :)' },
        { author: 'Doug Herschel', reviewerMeta: '3 reviews', rating: 5, when: 'Edited 2 hours ago', isNew: false, text: null },
        { author: 'Alana Mathews', reviewerMeta: '1 review', rating: 5, when: 'a day ago', isNew: true, text: null, ownerReply: 'Appreciate the 5 stars Alana! Thank you!' },
        { author: 'Glenn Waterston', reviewerMeta: '1 review', rating: 4, when: 'a day ago', isNew: true, text: null, ownerReply: 'Love the 5 star rating Glenn. Much appreciated!!' },
        { author: 'Rose Marimon', reviewerMeta: '1 review', rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: "Thanks for the 5 stars Rose! :)" },
        { author: 'david martin', reviewerMeta: null, rating: 5, when: '3 days ago', isNew: true, text: 'Awesome at dealing with my skin checks \u{1F4AA}', ownerReply: 'Hi David, glad we could take good care of you! Thanks for the thumbs up.' },
        { author: 'Eli P', reviewerMeta: 'Local Guide · 86 reviews · 4 photos', rating: 5, when: '3 days ago', isNew: true, text: 'First visit to the clinic from interstate move. Very happy with the overall care and service received.' },
        { author: 'Juliet Reeve', reviewerMeta: '8 reviews', rating: 5, when: 'Edited 4 days ago', isNew: false, text: 'Have always had great experiences with YourGP@Crace, both with the admin and the medical staff. The premises are easy to find, easy to park (and lots of parking), pleasant waiting areas, and doctors who take good care of me.', ownerReply: 'Hi Juliet, thank you for coming back to share this again! Always lovely to hear from you and so glad every visit continues to hit the mark. We’ll pass your kind words on to the whole Crace team.' },
        { author: 'Julie Pizzano', reviewerMeta: 'Local Guide · 34 reviews · 4 photos', rating: 5, when: 'Edited 4 days ago', isNew: false, text: null },
        { author: 'David Rose', reviewerMeta: '1 review', rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: 'Thank you for the 5 stars David!' },
        { author: 'Kay Alford', reviewerMeta: '3 reviews · 12 photos', rating: 5, when: '6 days ago', isNew: true, text: 'Dr Liu cut out a skin cancer from my hand yesterday. It was a difficult procedure as it was near a lot of veins and I take blood thinners, I have no fat on my hands and my skin is very fragile. He did an excellent job, working very … More' },
        { author: 'Jean Waghorn', reviewerMeta: '16 reviews', rating: 5, when: 'Edited 6 days ago', isNew: false, text: 'Dr Chan undertook my skin procedures skillfully and without pain. He is personable, knowledgeable and happy to answer questions . I will continue to see Dr Chan for any skin related issues.', ownerReply: 'Hi Jean, thank you for coming back to share this again! So glad Dr Chan continues to look after you so well. We’ll make sure he hears it.' },
      ],
      documentAudit: {
        labels: [
          'R31 (1 Apr)', 'R32 (9 Apr)', 'R33 (14 Apr)', 'R34 (21 Apr)', 'R35 (29 Apr)',
          'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)',
          'R41 (10 Jun)', 'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)',
          'R46 (14 Jul)', 'R47 (21 Jul)', 'R48 (28 Jul)', 'R49 (4 Aug)',
        ],
        values: [756, 490, 680, 688, 598, 718, 596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 877, 732],
        note: null,
      },
    },

    50: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1261, rolling20Avg: 4.6, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 393, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Matthew Lippiatt-Sidman', reviewerMeta: '1 review', rating: 5, when: 'Edited 4 days ago', isNew: false, text: null, ownerReply: 'Appreciate the 5 stars Matthew!!' },
        { author: 'Happy Banana', reviewerMeta: null, rating: 5, when: '6 days ago', isNew: true, text: "Very thorough and well explained skin check. Also checked my scalp which is the first time that's been done!" },
        { author: 'Tim W', reviewerMeta: '8 reviews · 3 photos', rating: 5, when: '3 days ago', isNew: true, text: 'Friendly staff, great doctors, very well hidden (better signage would be much appreciated) but overall a clean, well run practice.' },
        { author: 'Camilla Grosso', reviewerMeta: 'Local Guide · 23 reviews · 5 photos', rating: 5, when: '4 days ago', isNew: true, text: 'Best practice in Canberra! I have been seeing Dr Missen for a few years now and I can honestly say that in my 13+ years in Canberra this is the first time I felt seen and heard by a GP. Dr Missen is kind and professional and cares deeply … More' },
      ],
      documentAudit: {
        labels: [
          'R32 (9 Apr)', 'R33 (14 Apr)', 'R34 (21 Apr)', 'R35 (29 Apr)', 'R36 (6 May)',
          'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)',
          'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)',
          'R47 (21 Jul)', 'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)',
        ],
        values: [490, 680, 688, 598, 718, 596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 877, 732, 775],
        note: null,
      },
    },

    51: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1266, rolling20Avg: 4.95, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 393, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Helen Woittiez', reviewerMeta: 'Local Guide · 21 reviews', rating: 5, when: '6 minutes ago', isNew: true, text: 'I had an appointment with Dr Tom Wigglesworth. He was thorough, checked and explained everything, answered my questions and gave me plenty of time. He is kind and understanding.' },
        { author: 'Susan Murray', reviewerMeta: '6 reviews', rating: 5, when: '3 days ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 star review Susan! :)' },
        { author: 'Kerry Boden', reviewerMeta: '2 reviews', rating: 4, when: '3 days ago', isNew: true, text: null, ownerReply: 'Hi Kerry, thank you for the 4 stars! We appreciate you taking the time.' },
        { author: 'Sheree Bradley', reviewerMeta: '1 review', rating: 5, when: '4 days ago', isNew: true, text: 'Staff and doctors are friendly. I had a good experience with my visit \u{1F60A}', ownerReply: 'Hi Sheree, so glad your visit went well! Thank you for the kind words.' },
        { author: 'Danielle Lamothe', reviewerMeta: '3 reviews', rating: 5, when: '4 days ago', isNew: true, text: null },
      ],
      documentAudit: {
        labels: [
          'R33 (14 Apr)', 'R34 (21 Apr)', 'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)',
          'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)',
          'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)',
        ],
        values: [680, 688, 598, 718, 596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 877, 732, 775, 790],
        note: null,
      },
    },

    52: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1271, rolling20Avg: 4.95, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 395, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Simon Hopwood', reviewerMeta: '10 reviews', rating: 5, when: '21 hours ago', isNew: true, text: 'Highly recommend, our family experience has been excellent. Compassionate, caring and professional.', ownerReply: 'Really appreciate the kind words Simon. Love that your family has had an excellent experience here at YourGP@Crace. Thank you for the 5 stars!' },
        { author: 'Gaynor Hodder', reviewerMeta: null, rating: 5, when: '3 days ago', isNew: true, text: null, ownerReply: 'Thank you for the 5 stars Gaynor!' },
        { author: 'Andrew Italiano', reviewerMeta: '1 review', rating: 5, when: '4 days ago', isNew: true, text: 'it was very good' },
        { author: 'Alexander Kachalkow', reviewerMeta: 'Local Guide · 13 reviews · 235 photos', rating: 5, when: 'Edited 5 days ago', isNew: false, text: null, ownerReply: 'Appreciate the boost AGAIN, Alexander! Very thankful for the 5 star rating.' },
        { author: 'Super M', reviewerMeta: '3 reviews', rating: 5, when: 'Edited 6 days ago', isNew: false, text: 'Very thorough. Thanks' },
        {
          author: 'Bill Donald',
          reviewerMeta: '12 reviews',
          rating: 5,
          when: 'Edited 4 hours ago',
          isNew: false,
          text: 'My first visit with Dr Missen was most pleasant. He took sufficient time to cover all my needs and followed up with a number of referrals . His professionalism was excellent and his friendly manner confirmed my choice of a G.P.',
          // The owner reply thanks "Bill" for a positive impression of "Dr
          // Martin" — the review itself is about Dr Missen. Printed as-is.
          ownerReply: "Thanks so much, Bill! We're really glad to hear Dr Martin made such a positive impression and that you felt well looked after. We'll be sure to pass on your kind words — he'll be so pleased to hear them.",
        },
        { author: 'A-Team Canberra', reviewerMeta: 'Local Guide · 14 reviews', rating: 5, when: 'a day ago', isNew: true, text: 'Skin check with Dr Chi So; super professional, very careful, thorough and deliberate; as well as being kind and empathetic. The whole practice, including reception, seems very well managed and professional. Highly recommended for general GP services, but especially for the high quality skin-related services.', ownerReply: 'Hi there, so glad Dr Chi So and the whole team could look after you so well! We’ll make sure he hears this. Thank you for the lovely recommendation, especially on the skin services.' },
      ],
      documentAudit: {
        labels: [
          'R34 (21 Apr)', 'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)',
          'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)', 'R43 (23 Jun)',
          'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)', 'R48 (28 Jul)',
          'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
        ],
        values: [688, 598, 718, 596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 877, 732, 775, 790, 774],
        note: null,
      },
    },

    53: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1278, rolling20Avg: 4.75, trend: 'decreased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 398, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'robyn stewart', reviewerMeta: '1 review', rating: 5, when: '6 hours ago', isNew: true, text: 'Very good meditation cal centre. GP Janine Kelly always the best.' },
        { author: 'Denise Forbes', reviewerMeta: '3 reviews', rating: 5, when: 'Edited 23 hours ago', isNew: false, text: 'r GP @Crace is outstanding from Reception to Allied Nurses. The amazing Doctors are exceptionally caring, kind and knowledgeable. They are the top of the tree and I am so grateful. … More' },
        { author: 'Doug Fennell', reviewerMeta: '4 reviews', rating: 5, when: 'a day ago', isNew: true, text: null },
        { author: 'Lindsay Barton', reviewerMeta: '11 reviews · 8 photos', rating: 5, when: 'Edited 3 days ago', isNew: false, text: 'Superb, smooth professional and caring service as always - this is a great practice 💪' },
        { author: 'Mishka DC', reviewerMeta: '4 reviews', rating: 1, when: 'Edited 3 days ago', isNew: false, text: null, ownerReply: 'Thanks, Mishka!' },
        { author: 'Nina Parnell', reviewerMeta: '2 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'I feel that I am in good hands at this practice. I am confident that treatment decisions are in my best interests, coming from doctors that I trust. Importantly, my treating doctors are open to questions and take whatever time is required to discuss my concerns and issues.' },
        { author: 'Suzanne Wilm', reviewerMeta: '3 reviews', rating: 5, when: '5 days ago', isNew: true, text: null },
        { author: 'Prabha Sharma', reviewerMeta: '7 reviews', rating: 5, when: 'Edited 5 days ago', isNew: false, text: 'I am going here from the time it is open and always had a nice experience. Dr Beuth is my GP and she is the most caring person I ever met,she goes out of her way to help. I am very lucky to have such a beautiful Dr.' },
        { author: 'Lachlan Marks', reviewerMeta: '7 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'Really great team who know their stuff' },
        { author: 'Julian Ryan', reviewerMeta: 'Local Guide · 15 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'Have seen multiple GPs and nurses for desensitising. Professional care.' },
        { author: 'Rebecca Hoodless', reviewerMeta: '2 reviews', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'Paul H', reviewerMeta: '8 reviews', rating: 2, when: 'a day ago', isNew: true, text: "Seems expensive for the service you get, with lots of random fees for this, that and the other. Friends have had a similar experience (their words: they were 'shocked'). I was once charged an extra $40 for just 54 seconds, although the accuracy of the timing was certainly debatable." },
        { author: 'Rex Cover', reviewerMeta: '3 reviews', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'Tess McDonald', reviewerMeta: '9 reviews', rating: 5, when: 'Edited 6 days ago', isNew: false, text: 'The dr saw me at my appointed time. The dr listens and works with me to resolve issues.' },
      ],
      documentAudit: {
        labels: [
          'R35 (29 Apr)', 'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)',
          'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)',
          'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)', 'R48 (28 Jul)', 'R49 (4 Aug)',
          'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)', 'R53 (1 Sep)',
        ],
        values: [598, 718, 596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 877, 732, 775, 790, 774, 821],
        note: null,
      },
    },

    54: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1281, rolling20Avg: 4.8, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 398, rolling20Avg: 4.85, trend: 'decreased' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Mark Canning', reviewerMeta: '3 reviews', rating: 5, when: '3 hours ago', isNew: true, text: 'High quality doctors who are knowledgeable, care about their patients and provide helpful advice. You pay for it though.' },
        { author: 'Fiona Boxall', reviewerMeta: '17 reviews · 2 photos', rating: 5, when: 'Edited a day ago', isNew: false, text: "Great level of care. Wouldn't go anywhere else." },
        { author: 'John Ribeiro', reviewerMeta: '2 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'Dr. Kit Wong was very diligent and thorough during my full skin check, and he spotted an obvious area of concern on my forehead which needs immediate attention. My previous full skin check, at a different clinic, which was conducted only a … More', ownerReply: "Hi John, thank you for sharing this! We're so glad Dr Wong was thorough enough to catch what was missed elsewhere. That's exactly the standard of care we strive for. We hope everything gets sorted quickly and smoothly. We'll make sure Dr Wong hears this :)" },
        { author: 'Alex Carder', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'Paul H', reviewerMeta: '9 reviews', rating: 2, when: 'a week ago', isNew: true, text: "Seems expensive for the service you get, with lots of random fees for this, that and the other. Friends have had a similar experience (their words: they were 'shocked'). I was once charged an extra $40 for just 54 seconds, although the accuracy of the timing was certainly debatable." },
      ],
      documentAudit: {
        labels: [
          'R36 (6 May)', 'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)',
          'R41 (10 Jun)', 'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)',
          'R46 (14 Jul)', 'R47 (21 Jul)', 'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)',
          'R51 (18 Aug)', 'R52 (25 Aug)', 'R53 (1 Sep)', 'R54 (8 Sep)',
        ],
        values: [718, 596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 877, 732, 775, 790, 774, 821, 819],
        note: null,
      },
    },

    55: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1285, rolling20Avg: 4.8, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 399, rolling20Avg: 4.85, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Diane Bray', reviewerMeta: '1 review', rating: 5, when: '15 hours ago', isNew: true, text: 'Dr Julie is always supportive and thorough. Staff at reception welcoming the respectful' },
        { author: 'Jo Berry', reviewerMeta: '1 review', rating: 5, when: '16 hours ago', isNew: true, text: null },
        { author: 'Kendall Morrison', reviewerMeta: '2 reviews', rating: 5, when: 'a day ago', isNew: true, text: null },
        { author: 'Annh Pacar', reviewerMeta: 'Local Guide · 16 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'I loved the building, the clinic is very clean and tidy, all the receptionists are very friendly and very helpful. The doctor that I went to see is very knowledgeable, kind and very professional. I really loved my experience over YourGP@Crace.' },
        { author: 'Jordyn Singh', reviewerMeta: 'Local Guide · 9 reviews · 50 photos', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'Harry Trivedi', reviewerMeta: 'Local Guide · 4 reviews · 22 photos', rating: 5, when: 'a day ago', isNew: true, text: null },
      ],
      documentAudit: {
        labels: [
          'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)',
          'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)',
          'R47 (21 Jul)', 'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)',
          'R52 (25 Aug)', 'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)',
        ],
        // R48-R54 corrected against Report #56's own re-plot of this same
        // window (which re-shows R48-R55 unchanged): the value 877 had
        // been entered one slot too late, at R54 instead of R48, pushing
        // R48-R53's real values (732, 775, 790, 774, 821, 819) forward by
        // one each. R55's own value (766) already matched independently
        // and needed no change.
        values: [596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 877, 732, 775, 790, 774, 821, 819, 766],
        note: null,
      },
    },

    56: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1289, rolling20Avg: 4.75, trend: 'decreased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 399, rolling20Avg: 4.85, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Jenny Purseglove', reviewerMeta: '8 reviews', rating: 4, when: 'Edited a day ago', isNew: false, text: 'Got to see my GP fairly promptly and very happy with the consult. Thank you .', ownerReply: 'Hi Jenny, so glad you were seen promptly and that consult hit the mark! Thank you for taking the time to leave a review.' },
        { author: 'judith Peterson', reviewerMeta: '1 review', rating: 5, when: '3 days ago', isNew: true, text: "I get my skin checked here and wouldn't go any where else. Exceptional servcie" },
        { author: 'Hema', reviewerMeta: '2 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'Dr Pyae is very thorough, has a warm demeanour, and easy to talk to.', ownerReply: "Hi Hema, so glad Dr Pyae could look after you so well! We'll make sure he hears this. Thank you for the kind words." },
        { author: 'Margaret Salmon', reviewerMeta: '1 review', rating: 5, when: '5 days ago', isNew: true, text: 'Friendly polite reception. Dr Mackenzie is warm, extremely thorough, empathetic and supportive.' },
        { author: 'John Kelly', reviewerMeta: '6 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'Very kind, thorough and professional. Would highly recommend.', ownerReply: 'Hi John, thank you for the recommendation! So glad the whole experience hit the mark.' },
        { author: 'Diane Bray', reviewerMeta: '2 reviews', rating: 5, when: '6 days ago', isNew: true, text: 'Dr Julie is always supportive and thorough. Staff at reception welcoming the respectful' },
        { author: 'Linda Stuart', reviewerMeta: '11 reviews', rating: 5, when: 'Edited 4 days ago', isNew: false, text: null, ownerReply: 'Thanks again for the 5 stars Linda! Really appreciate that you took the time once more :)' },
      ],
      documentAudit: {
        labels: [
          'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)',
          'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)',
        ],
        values: [612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 877, 732, 775, 790, 774, 821, 819, 766, 783],
        note: null,
      },
    },

    57: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1295, rolling20Avg: 4.6, trend: 'decreased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 399, rolling20Avg: 4.85, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Gordon Voelker', reviewerMeta: null, rating: 5, when: '3 minutes ago', isNew: true, text: null },
        { author: 'Joshua chapman', reviewerMeta: '4 reviews', rating: 5, when: 'a day ago', isNew: true, text: 'Fantastic doctors/staff. Very caring and supportive' },
        { author: 'Christian Riley', reviewerMeta: 'Local Guide · 25 reviews · 7 photos', rating: 4, when: 'Edited a day ago', isNew: false, text: 'I always get great care at Crace, really grateful for their availability, professionalism and continuity of care.' },
        { author: 'Philippa Brotchie', reviewerMeta: '2 reviews', rating: 4, when: 'a day ago', isNew: true, text: null, ownerReply: 'Appreciate the high rating Philippa. Cheers!' },
        { author: 'Grahame Bailie', reviewerMeta: '5 reviews · 16 photos', rating: 4, when: 'Edited 4 days ago', isNew: false, text: null, ownerReply: 'Thank you for taking the time to give us a rating Grahame!' },
        { author: 'Emma Baldock', reviewerMeta: 'Local Guide · 12 reviews · 5 photos', rating: 5, when: 'Edited 4 days ago', isNew: false, text: 'Expert Specialist Healthcare delivered with compassion. It has been great to find skilled knowledge Skin Specialist General Practitioners who provide; diagnoses, treatment and when necessary referral to other Specialist care. My experiences have been positive from initial consultation through procedures and post surgery care with the knowledgeable skilled Practice Registered Nurses.', ownerReply: "Hi Emma, thank you for such a thoughtful and detailed review! So glad the whole journey from consultation through post-procedure care has been a positive one. We'll pass your kind words on to the whole team." },
        { author: 'Greg Corben', reviewerMeta: '3 reviews', rating: 3, when: 'Edited 5 days ago', isNew: false, text: null, ownerReply: "Hi Greg, thank you for the rating! If there's anything we could do to improve your experience, we'd love to hear from you at https://yourgp.group/contact-us." },
        { author: 'Kaye Holland', reviewerMeta: '3 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'Happy with everything regarding my appt' },
        {
          author: 'Nyomi Murphy',
          reviewerMeta: 'Local Guide · 166 reviews · 17 photos',
          rating: 1,
          when: '6 days ago',
          isNew: true,
          text: "While the physician's care was exceptional, my experience with the clinic's administration was deeply concerning. Despite prior confirmation during a phone inquiry that DVA coverage was accepted, it is not! The clinic refused to bill DVA upon my arrival. Furthermore, the administrative staff demonstrated a lack of professional knowledge regarding payment procedures, which appeared inconsistent across visits. Their conduct was unprofessional, as they were observed discussing patients disparagingly, rolling their eyes and then complaining about additional administrative tasks related to another patient, with the clinic receiving a Medicare rebates and they have to do extra work to fix it up, within earshot of others.",
        },
      ],
      documentAudit: {
        labels: [
          'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)',
          'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)',
        ],
        values: [709, 617, 783, 835, 778, 683, 669, 719, 655, 877, 732, 775, 790, 774, 821, 819, 766, 783, 681],
        note: null,
      },
    },

    58: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1301, rolling20Avg: 4.6, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 399, rolling20Avg: 4.85, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Catherine Johnston', reviewerMeta: '5 reviews', rating: 5, when: 'Edited an hour ago', isNew: true, text: 'Excellent care - receptionists are friendly and helpful, the nurses are professional and knowledgeable and the doctors are approachable knowledgeable and informative. Thank you to everyone', ownerReply: 'Thank you for the wonderful 5 stars Catherine!' },
        { author: 'Michelle Pont', reviewerMeta: '2 reviews', rating: 5, when: '21 hours ago', isNew: true, text: 'Excellent' },
        { author: 'Helen Potter', reviewerMeta: '7 reviews', rating: 5, when: 'Edited 3 days ago', isNew: false, text: 'Dr William Fong is a nice and friendly doctor', ownerReply: 'Thanks, Helen. I will pass this on to Krystle.' },
        { author: 'Susanna Scarlett', reviewerMeta: '10 reviews · 1 photo', rating: 5, when: '4 days ago', isNew: true, text: null },
        { author: 'Renan Adams', reviewerMeta: 'Local Guide · 10 reviews', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'Liz C', reviewerMeta: '1 review', rating: 5, when: '6 days ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 star rating Liz!' },
      ],
      documentAudit: {
        labels: [
          'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)',
          'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)',
        ],
        values: [617, 783, 835, 778, 683, 669, 719, 655, 877, 732, 775, 790, 774, 821, 819, 766, 783, 681, 479],
        note: null,
      },
    },

    59: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1304, rolling20Avg: 4.9, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 402, rolling20Avg: 4.65, trend: 'decreased' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Renee Deger', reviewerMeta: 'Local Guide · 14 reviews · 3 photos', rating: 5, when: 'Edited 17 hours ago', isNew: false, text: "Dr Vanessa Thorn is extremely knowledgeable and thorough with my family's health. I find her willingness to talk through and explore treatment options with me, about health concerns ensures me. That we are on the right path to make successful health outcomes." },
        { author: 'Judi Freer', reviewerMeta: '2 reviews', rating: 5, when: 'Edited 18 hours ago', isNew: false, text: "I'm extremely happy with the service provided to me by all whom I reacted with during my visit to YourGP@Crace and I would recommend it to any of my friends who might have a need for medical advice and assistance." },
        { author: 'Arjay Rekrap', reviewerMeta: 'Local Guide · 23 reviews', rating: 5, when: 'Edited a day ago', isNew: false, text: 'Parking not a problem. Plenty of seating in Reception. Receptionists extremely knowledgeable and professional. Nurses and Doctors friendly and very competent. A stress free experience.', ownerReply: "Hi Arjay, stress free from the car park to the consult. That's exactly what we aim for! Thank you for the kind words." },
        { author: 'Joan Swan', reviewerMeta: '6 reviews', rating: 5, when: '4 days ago', isNew: true, text: 'Excellent experience with Dr Theiham Ibrahim for my skin check, and with the helpful reception staff as a whole. Thank you.' },
        { author: 'Lyndal Johnson', reviewerMeta: '3 reviews', rating: 5, when: 'Edited 4 days ago', isNew: false, text: 'I’m relatively new to Canberra and found this medical practice through … More', ownerReply: 'Hi Lyndal, welcome to Canberra! So glad a recommendation brought you to us and that the team has been able to look after you so well. Reviews like this mean a lot. Thank you for sharing!' },
        { author: 'Joe Podlesky', reviewerMeta: '11 reviews', rating: 5, when: '5 days ago', isNew: true, text: "Fast, informative, and had a where's Wally page on the ceiling which was a nice distraction." },
        { author: 'David Swanton', reviewerMeta: '9 reviews', rating: 5, when: '6 days ago', isNew: true, text: 'Very professional reception. Appointments seem to be on time and my doctor was personable and understanding of my needs. Was bulk billed for a quick call back too. I would recommend.', ownerReply: 'Hi David, so glad everything ran smoothly from start to finish! Thank you for the kind words and the recommendation.' },
        { author: 'Simone Doherty', reviewerMeta: '12 reviews', rating: 4, when: 'Edited 6 days ago', isNew: false, text: "Appointment was thorough and on time. Really appreciated the nurse's and doctor's assistance and advice." },
        { author: "Mel O'Callaghan", reviewerMeta: '2 reviews', rating: 1, when: 'a day ago', isNew: true, text: "Zero stars if possible. Nurse wasn't qualified enough to provide routine vaccinations for 4 month consult. Struggled to count 8 weeks between 10 August and 12 October. Aust vaccine schedule and a Midwife GP confirmed it was ample spacing. Just another medical professional who doesn't listen or double check their outdated info and wastes new mother's time and sanity when already run down caring for young baby. Didn't even do the courtesy of looking at file and calling to reschedule appointment when it was booked at previous appointment.", ownerReply: "Hi Mel, thank you for sharing this and we're truly sorry for the experience, especially at such a demanding time as a new mum. A member of our team will be in touch with you directly to discuss this further." },
        { author: 'Tayla Wilesmith', reviewerMeta: '1 review', rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars Tayla!' },
        { author: 'James M', reviewerMeta: '5 reviews', rating: 5, when: '6 days ago', isNew: true, text: null, ownerReply: 'Appreciate you taking the time to leave us a 5 star rating James!' },
      ],
      documentAudit: {
        labels: [
          'R41 (10 Jun)', 'R42 (17 Jun)',
          'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)',
        ],
        values: [783, 835, 778, 683, 669, 719, 655, 877, 732, 775, 790, 774, 821, 819, 766, 783, 681, 479, 628],
        note: null,
      },
    },

    60: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.7, reviewCount: 1305, rolling20Avg: 4.95, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 402, rolling20Avg: 4.65, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: 'Carol Lamont', reviewerMeta: '2 reviews', rating: 5, when: 'Edited 3 days ago', isNew: false, text: 'Easy booking process\nAlways professional and friendly', ownerReply: 'Hi Carol! Thanks so much for the kind words. Appreciate you taking the time to leave us a review.' },
        { author: 'Geoff V', reviewerMeta: '7 reviews · 1 photo', rating: 5, when: '5 days ago', isNew: true, text: "I can't speak highly enough about Dr Kit Wong. He is very knowledgeable and thorough with his skin checks. Importantly, he is also personable." },
        { author: 'Timothy East', reviewerMeta: '1 review', rating: 5, when: '19 hours ago', isNew: true, text: 'Wonderful' },
        { author: 'David Horvath', reviewerMeta: '4 reviews · 1 photo', rating: 5, when: 'Edited 2 days ago', isNew: false, text: "Dr James Manley is the consummate professional, friendly and caring bedside manner, and absolutely knows his stuff. If I had of found Dr James years before, I doubt my health would have gotten as bad as it did.\nMy strongest endorsement is for Dr James Manley, he's an absolute godsend that has a level of empathy, care and amazing knowledge of the different systems, laterally thinking and taking into account the whole picture of health.\nI can't recommended this champion of a doctor highly enough. 10/10!\n\nThanks for your work, Doc!" },
      ],
      documentAudit: {
        labels: [
          'R42 (17 Jun)',
          'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)',
        ],
        values: [835, 778, 683, 669, 719, 655, 877, 732, 775, 790, 774, 821, 819, 766, 783, 681, 479, 628, 579],
        note: null,
      },
    },

    61: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1309, rolling20Avg: 4.95, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 403, rolling20Avg: 4.65, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
        // New this week — Kenny feedback, Category 3 asked for Garema
        // alongside the existing three clinics once real numbers were
        // available; this is its first report with any data behind it,
        // so there's no earlier history to backfill.
        { name: 'Garema Place Surgery', address: 'Florina Building, 1 Garema Pl, Canberra ACT 2601, Australia', rating: 3.8, reviewCount: 86, rolling20Avg: 4.9, trend: 'increased' },
      ],
      weekReviews: [
        { author: 'Joyce McNiven', reviewerMeta: '', rating: 5, when: 'a day ago', isNew: true, text: 'Courtesy shown by all staff', ownerReply: 'Thank you for the kind words Joyce. Appreciate you taking the time to leave us a rating!' },
        { author: 'John Goggins', reviewerMeta: '3 reviews', rating: 5, when: '4 days ago', isNew: true, text: "Dr Will is an amazing young doctor who makes an old fossil (me) feel very special. Crace's office personnel are friendly, professional and knowledgeable." },
        { author: 'Bev Gordon', reviewerMeta: '5 reviews', rating: 5, when: 'Edited 4 days ago', isNew: false, text: null, ownerReply: 'Thank you for another 5-rating Bev!!' },
        { author: 'Cilla ryan', reviewerMeta: '1 review', rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: 'Thank you for the 5 stars Cilla!!!' },
        { author: 'Jan McGuinness', reviewerMeta: '10 reviews', rating: 5, when: '6 days ago', isNew: true, text: 'On time and very well\nOrganised' },
        { author: 'Rod Bobeldijk', reviewerMeta: '2 reviews', rating: 5, when: 'Edited 16 hours ago', isNew: false, text: null, ownerReply: 'Thanks, Rod.' },
        { author: 'Pen Davie', reviewerMeta: '4 reviews', rating: 5, when: 'a day ago', isNew: true, text: 'Excellent GPs and nurses, with specialities across a range of areas.', ownerReply: 'Hi Pen, thank you for the kind words! So glad the team has been able to look after you well.' },
        { author: 'Graeme', reviewerMeta: 'Local Guide · 10 reviews', rating: 5, when: 'a day ago', isNew: true, text: "All doctors I've seen here over the exact issues have been excellent and thoroughly professional and supportive. They all listened to my exact issues and did so with the utmost care." },
        { author: 'Bradley Thompson', reviewerMeta: '6 reviews', rating: 5, when: '3 days ago', isNew: true, text: "I can't recommend this medical practice highly enough. After over 15 years under their care, I can honestly say they are among the best in Canberra. The doctors and staff are professional, compassionate, dedicated and always go above and ... More", ownerReply: "Hi Bradley, 15 years and words like these. Thank you so much, this genuinely means a lot to us. We'll make sure the whole team hears this." },
        { author: 'Karin Gustavsson', reviewerMeta: '', rating: 4, when: '3 days ago', isNew: false, text: null, ownerReply: 'Appreciate the 4-stars Karin! Thank you for taking the time.' },
        { author: 'Steph C', reviewerMeta: '2 reviews', rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 stars Steph! Appreciate!' },
        { author: 'Peter Davies', reviewerMeta: '1 review', rating: 5, when: '4 days ago', isNew: true, text: 'I have been going to the GP Surgery for many years, and my experiences have always been exceptionally good.' },
        { author: 'Lucinda Whitwell', reviewerMeta: '1 review', rating: 5, when: '5 days ago', isNew: true, text: 'I have received outstanding medical treatment at Garema Place Surgery.', ownerReply: 'Hi Lucinda, thank you so much! So glad the team at Garema could look after you so well.' },
        { author: 'Catherine Ellis', reviewerMeta: '1 review', rating: 4, when: '6 days ago', isNew: true, text: null, ownerReply: 'Thank you the 4 stars Catherine. We appreciate you taking the time to rate us!' },
        { author: 'Amanda', reviewerMeta: 'Local Guide · 103 reviews · 181 photos', rating: 5, when: '6 days ago', isNew: true, text: null },
        { author: 'Sue Jameson', reviewerMeta: '2 reviews', rating: 5, when: '6 days ago', isNew: true, text: 'The care is exceptional. I feel very lucky to be in this practice. The checking is consistent and the follow ups the same! I have always been able to get an appointment if I urgently need one.' },
      ],
      documentAudit: {
        labels: [
          'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)',
        ],
        values: [778, 683, 669, 719, 655, 877, 732, 775, 790, 774, 821, 819, 766, 783, 681, 479, 628, 579, 740],
        note: null,
      },
    },

    62: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1316, rolling20Avg: 5, trend: 'increased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 406, rolling20Avg: 4.65, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
        { name: 'Garema Place Surgery', address: 'Florina Building, 1 Garema Pl, Canberra ACT 2601, Australia', rating: 3.8, reviewCount: 86, rolling20Avg: 4.85, trend: 'decreased' },
      ],
      weekReviews: [
        { author: 'Emma Hartnall Hall', reviewerMeta: 'Local Guide · 31 reviews · 30 photos', rating: 5, when: '13 hours ago', isNew: true, text: null },
        { author: 'BevandHarv Bissett', reviewerMeta: '2 reviews', rating: 5, when: 'Edited 19 hours ago', isNew: false, text: 'I am 100% satisfied', ownerReply: "Thanks so much! 😊 We're absolutely thrilled to hear you're both 100% satisfied — that really makes our whole team smile! 🤗" },
        { author: 'Gillian Unger', reviewerMeta: '5 reviews · 3 photos', rating: 5, when: 'Edited a day ago', isNew: false, text: 'This is excellent supportive practice with considerate knowledge doctors. I am very happy to be a patient here.' },
        { author: 'Bill Donald', reviewerMeta: '12 reviews', rating: 5, when: 'a day ago', isNew: true, text: 'Dr Sandeep Pratap was punctual and professional. He took great care to understand the issue and offer advice and solutions. He is a very friendly person and takes time to get to know you. Very well done.' },
        { author: 'Reiham Ibrahim', reviewerMeta: '1 review', rating: 5, when: '2 days ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars Reiham!! :)' },
        { author: 'Maree Heaume', reviewerMeta: '2 reviews', rating: 5, when: 'Edited 2 days ago', isNew: false, text: 'The nurse was lovely, and very caring' },
        { author: 'Mark Jekabsons', reviewerMeta: 'Local Guide · 25 reviews · 235 photos', rating: 5, when: '3 days ago', isNew: true, text: 'I can not recommend Dr Penny Gosling highly enough, nor thank her adequately for her care, compassion and support during a very difficult time for our family.', ownerReply: "Hi Mark, thank you for sharing this. We're so sorry to hear it has been a difficult time for your family, and we're glad Dr Gosling could support you through it. We'll make sure she reads your words." },
        { author: 'Emili Tajmer', reviewerMeta: 'Local Guide · 23 reviews · 2 photos', rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 stars Emili!!' },
        { author: 'Anna Losanno', reviewerMeta: '4 reviews', rating: 5, when: '4 days ago', isNew: true, text: 'Great professional service and very friendly staff. Would highly recommend going to this clinic.', ownerReply: 'Hi Anna, thank you for the kind words and the recommendation! So glad the team made a great impression.' },
        { author: 'Christina', reviewerMeta: '4 reviews · 1 photo', rating: 5, when: '6 days ago', isNew: true, text: 'While there was a wait, I was very happy with the skin check.' },
        { author: 'Christina Maxymenko', reviewerMeta: '4 reviews', rating: 5, when: '18 hours ago', isNew: true, text: 'Doctor Chi treated me as a person. He was extremely informative and professional.' },
        { author: 'Nicole Taylor', reviewerMeta: '2 reviews', rating: 5, when: 'a day ago', isNew: true, text: null },
        { author: 'Ekita Mackay', reviewerMeta: 'Local Guide · 8 reviews · 13 photos', rating: 5, when: '6 days ago', isNew: true, text: null, ownerReply: 'Appreciate the 5 stars Ekita!' },
        { author: 'Rod Bobeldijk', reviewerMeta: '2 reviews', rating: 5, when: 'Edited a week ago', isNew: false, text: null },
        { author: 'Leonie Ripper', reviewerMeta: '', rating: 5, when: '12 hours ago', isNew: true, text: 'I have been a patient since 2008! The care, the kindness and the service is exceptional' },
        { author: 'Susan Little', reviewerMeta: '1 review', rating: 5, when: '15 hours ago', isNew: true, text: 'Lovely staff, appointments on time and I especially appreciate dr Katherine Simpson. Kind caring and knowledgeable.' },
        { author: 'Katerina Gjorgievski', reviewerMeta: '', rating: 5, when: '18 hours ago', isNew: true, text: 'Excellent doctors, Reception team always welcoming, helpful and efficient.' },
        { author: 'Susan Barnard', reviewerMeta: '2 reviews · 1 photo', rating: 5, when: '21 hours ago', isNew: true, text: null },
        { author: 'Catherine Ford', reviewerMeta: 'Local Guide · 13 reviews · 1 photo', rating: 5, when: 'Edited a day ago', isNew: false, text: "I can't recommend Garema Place Surgery highly enough. Dr Donaghy has been my regular GP for many years and I could not wish for better medical care - kind, understanding and knowledgeable." },
        { author: 'Ronce Phil', reviewerMeta: 'Local Guide · 36 reviews · 3 photos', rating: 5, when: 'a day ago', isNew: true, text: "Although it's not a general Bulk Billing Practice, my wife and I don't mind when there is the out of pocket expense. Appointments are on time 90% of the time, and we appreciate our GP, Dr Peter Barger, very much." },
        { author: 'Susan Hayward', reviewerMeta: '1 review', rating: 5, when: 'a day ago', isNew: true, text: null },
        { author: 'Lynette Tomkins', reviewerMeta: '', rating: 5, when: '3 days ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars Lynette! Appreciate!' },
        { author: 'Sonia Strickland', reviewerMeta: 'Local Guide · 19 reviews', rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: 'Appreciate the 5 star rating Sonia!' },
        { author: 'Jane Graham', reviewerMeta: 'Local Guide · 71 reviews · 94 photos', rating: 5, when: '5 days ago', isNew: true, text: null },
        { author: 'Jess', reviewerMeta: 'Local Guide · 32 reviews · 6 photos', rating: 4, when: '5 days ago', isNew: true, text: 'Such care and attention really great surgery, always innovating as well, checkin via app when you arrive, AI notes and reminders via sms, onsite nurse for some checks to be done as well which is great 😊', ownerReply: "Hi Jess, thank you for the kind words! So glad you're enjoying the check-in app, the SMS reminders and the on-site nurse. We're always working on ways to make visits easier." },
      ],
      documentAudit: {
        labels: [
          'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)',
        ],
        values: [683, 669, 719, 655, 877, 732, 775, 790, 774, 821, 819, 766, 783, 681, 479, 628, 579, 740, 917],
        note: null,
      },
    },

    // Report #63 — rolling-20 averages built from a standalone baseline
    // spreadsheet plus per-site new-review screenshots (Crace, Denman,
    // Garema; Lyneham had no new reviews this week), rather than the full
    // PDF deck. Every review shown counts as an addition to the rolling
    // window, edited or not — confirmed this report, unlike earlier
    // reports which may have filtered edits out. `reviewCount` is Report
    // #62's own count plus the number of reviews sent this report, per
    // site (Crace +10, Denman +3, Garema +4, Lyneham +0) — `rating`
    // (Google's own all-time overall average, not recomputable from a
    // handful of new reviews without its underlying total) is carried
    // forward unchanged from Report #62 rather than guessed at.
    63: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1326, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 409, rolling20Avg: 4.65, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
        { name: 'Garema Place Surgery', address: 'Florina Building, 1 Garema Pl, Canberra ACT 2601, Australia', rating: 3.8, reviewCount: 90, rolling20Avg: 4.85, trend: 'increased' },
      ],
      weekReviews: [
        { author: 'Natasha', site: 'Crace', reviewerMeta: '13 reviews', rating: 5, when: '4 days ago', isNew: true, text: 'I see Dr Ibrahim yearly for a skin check and she is absolutely wonderful. She performs a thorough check whilst being friendly and professional, making it a comfortable experience. Reception staff always provide exceptional service.' },
        { author: 'B.B. Designs Australia', site: 'Crace', reviewerMeta: '1 review', rating: 5, when: '2 days ago', isNew: true, text: 'Very organised and swift response to my appointment', ownerReply: 'Hi there, thank you for the kind words! So glad we got you in swiftly.' },
        { author: 'Nick Gray', site: 'Crace', reviewerMeta: '1 review', rating: 5, when: '4 days ago', isNew: true, text: 'John was very professional with both the pre-op teli health and the procedure. Was still a bit anxious about the procedure for obvious reasons. … More', ownerReply: 'Thanks, Nick. Would you be happy to cut and paste that to my Canberra vasectomy review page? https://yourgp.group/VasectomyReviews Cheers, JD' },
        { author: 'Wendy Lissing', site: 'Crace', reviewerMeta: '', rating: 5, when: 'a day ago', isNew: true, text: null, ownerReply: 'Cheers for the 5 stars Wendy!!!' },
        { author: 'Delia Witney', site: 'Crace', reviewerMeta: '', rating: 5, when: '7 hours ago', isNew: true, text: 'Polite, professional staff and there was minimum delay in waiting to see the doctor.' },
        { author: 'Brenda McCowen', site: 'Crace', reviewerMeta: 'Local Guide · 78 reviews · 35 photos', rating: 5, when: 'Edited 4 days ago', isNew: false, text: 'My husband and I see Dr Lisa Bron as our GP at My GP at Crace. On arriving Receptions are always on the ball and very pleasant. We see our GP who is so lovely. A good down to earth Dr that you can comfortably talk to. We never go away … More', ownerReply: "Hi Brenda and Gary, thank you for coming back to share this again. Being described as down to earth, easy to talk to and great at instilling confidence is about the best thing a GP can read, and Dr Bron is getting a copy of this. We're glad the whole practice, from reception through to the nurses and doctors, has looked after you both so well." },
        { author: 'Jan McGuinness', site: 'Crace', reviewerMeta: '10 reviews', rating: 5, when: 'Edited a day ago', isNew: true, text: 'On time and very well Organised Information was clearly presented with the treatment plan for a melanoma that I had not noticed myself', ownerReply: "Hi Jan, thank you for coming back to add more detail. We're so glad everything was explained clearly and that you felt well looked after. This one is getting passed around the team." },
        { author: 'desiree rees', site: 'Crace', reviewerMeta: '1 review', rating: 5, when: 'Edited 2 days ago', isNew: false, text: 'Compassionate, on the ball and I appreciate the electronic reminders for blood tests.' },
        { author: 'Greg', site: 'Crace', reviewerMeta: '4 reviews', rating: 5, when: 'Edited 22 hours ago', isNew: false, text: 'A very good GP practice with knowledgeable and helpful clinicians. They provide a wide range of services.', ownerReply: "Thanks so much, Greg! We're really glad to hear you've had such a good experience with our team and the care we provide. Appreciate you taking the time to share this!" },
        { author: 'Julie Shain', site: 'Crace', reviewerMeta: '7 reviews · 1 photo', rating: 5, when: 'Edited a day ago', isNew: false, text: 'Satisfied with professionalism and advice.', ownerReply: 'Hi Julie, thank you for the kind words! So glad the visit left you feeling well advised.' },
        { author: 'Chris Kim', site: 'Denman', reviewerMeta: '4 reviews', rating: 5, when: '14 minutes ago', isNew: true, text: 'Excellent care' },
        { author: 'Christina Maxymenko', site: 'Denman', reviewerMeta: '5 reviews', rating: 5, when: '6 days ago', isNew: true, text: 'Doctor Chi treated me as a person. He was extremely informative and professional.', ownerReply: "Hi Christina, \"treated me as a person\" is lovely to read. Thank you for the kind words! So glad Dr So was informative and professional with you. He'll be very happy to hear this." },
        { author: 'Nicole Taylor', site: 'Denman', reviewerMeta: '2 reviews', rating: 5, when: 'a week ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars Nicole!' },
        { author: 'Libby Vogt', site: 'Garema', reviewerMeta: '4 reviews', rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: 'Appreciate the 5 stars Libby!!' },
        { author: 'Jane Spittle', site: 'Garema', reviewerMeta: '', rating: 4, when: '5 days ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars Jane. Appreciate you taking the time!' },
        { author: 'Robert and Dancice Duffield', site: 'Garema', reviewerMeta: 'Local Guide · 27 reviews · 8 photos', rating: 5, when: 'a day ago', isNew: true, text: 'Very nice staff and easily accessed.', ownerReply: 'Hi Robert and Danice, thank you for the kind words! So glad the staff made you feel welcome and that getting in was easy.' },
        { author: 'J M', site: 'Garema', reviewerMeta: '3 reviews', rating: 5, when: '4 days ago', isNew: true, text: 'Good practice and good staff. Bookings etc are easy. Doctors (Rachel Lay) are good listeners and provide good advice.', ownerReply: "Hi there, thank you for the kind words! So glad bookings are easy and that Dr Lay has been a good listener. We'll make sure she hears this." },
      ],
      documentAudit: {
        labels: [
          'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)', 'R63 (10 Nov)',
        ],
        values: [669, 719, 655, 877, 732, 775, 790, 774, 821, 819, 766, 783, 681, 479, 628, 579, 740, 917, 722],
        note: null,
      },
    },

    // Report #64 — same screenshot-based process as #63, but this time
    // each clinic's own Google Reviews card screenshot showed its live
    // overall rating/reviewCount directly (e.g. "4.0★, 107 reviews" for
    // Garema) rather than needing to be estimated by addition — used
    // those printed figures as-is rather than Report #63's add-on-top
    // workaround. Reviews that matched ones already added into the
    // rolling window last report (same reviewer, same text, now dated
    // "a week ago") were confirmed with Kenny as repeats and dropped
    // rather than double-counted.
    64: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1329, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 409, rolling20Avg: 4.65, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.8, trend: 'unchanged' },
        { name: 'Garema Place Surgery', address: 'Florina Building, 1 Garema Pl, Canberra ACT 2601, Australia', rating: 4.0, reviewCount: 107, rolling20Avg: 4.9, trend: 'increased' },
      ],
      weekReviews: [
        { author: 'John Gladwin', site: 'Crace', reviewerMeta: '', rating: 5, when: '2 hours ago', isNew: true, text: 'Excellent service and Dr Liu is awesome.' },
        { author: 'Michael Ovchinnikov', site: 'Crace', reviewerMeta: 'Local Guide · 189 reviews · 252 photos', rating: 5, when: '4 hours ago', isNew: true, text: 'Rayond was very lovely, polite and knowledgeable. Will definitely be back.' },
        { author: 'Patrick Green', site: 'Crace', reviewerMeta: '3 reviews', rating: 5, when: '6 hours ago', isNew: true, text: null },
        { author: 'Rachel Newman', site: 'Crace', reviewerMeta: '', rating: 5, when: '7 hours ago', isNew: true, text: null },
        { author: 'John Deery', site: 'Crace', reviewerMeta: '3 reviews', rating: 5, when: 'a day ago', isNew: true, text: 'Of course I am giving this 5 stars!' },
        { author: 'Alexander Kachalkov', site: 'Crace', reviewerMeta: 'Local Guide · 13 reviews · 238 photos', rating: 5, when: 'Edited a day ago', isNew: false, text: null, ownerReply: 'Appreciate the boost AGAIN, Alexander! Very thankful for the 5 star rating.' },
        { author: 'Corina White', site: 'Crace', reviewerMeta: '11 reviews', rating: 5, when: '3 days ago', isNew: true, text: 'Top-Shelf Doctor and Fantastic Practice! I first met Dr Sheahan Raanasinghe at YourGP in Lyneham, shortly after moving to … More', ownerReply: "Hi Corina, following your GP from Lyneham to Crace is about the biggest compliment a patient can give, and Dr Sheahan's quirky personality is well known around here. Saturday appointments and telehealth are there for busy families like yours, so it's good to hear they help. Thank you for taking the time to write all this." },
        { author: 'Warren Cox', site: 'Crace', reviewerMeta: '1 review', rating: 5, when: 'Edited 6 days ago', isNew: false, text: 'All Good', ownerReply: 'Hi Warren! Thanks for taking the time to leave us a review again. Appreciate the 5 stars second round! :)' },
        { author: 'Chris Harris', site: 'Crace', reviewerMeta: '1 review', rating: 5, when: 'a week ago', isNew: true, text: 'Always kept informed of my health. Dr Liu is great', ownerReply: 'Hi Chris, thank you for the kind words! So glad you feel kept in the loop with your health. Dr Liu will enjoy this one.' },
        { author: 'Michelle Searle', site: 'Denman', reviewerMeta: '2 reviews', rating: 5, when: '9 hours ago', isNew: true, text: "Dr Manly is an outstanding Dr, he has gone above and beyond to help me with my issues. He's very caring, listens and I feel heard, not rushed out the door or off the phone like I'm just a number. … More" },
        { author: 'Tamem Merzadah', site: 'Denman', reviewerMeta: '7 reviews · 2 photos', rating: 5, when: '4 days ago', isNew: true, text: 'Very helpful', ownerReply: 'Thank you for taking the time to leave us a 5 stars and a kind comment Tamem!' },
        { author: 'Sarah', site: 'Garema', reviewerMeta: '1 review', rating: 4, when: '23 hours ago', isNew: true, text: null },
        { author: 'Jem Hamilton', site: 'Garema', reviewerMeta: '2 reviews', rating: 5, when: 'a day ago', isNew: true, text: 'To find a family dr that is exceptionally capable of looking after all of our family medical needs (some quiet complex) is not an easy thing anymore. Dr Katherine Simpson is that Dr. She is kind, respectful, she really listens, thorough and … More' },
        { author: 'Helen Marks', site: 'Garema', reviewerMeta: 'Local Guide · 135 reviews · 19 photos', rating: 5, when: 'Edited a day ago', isNew: false, text: 'I have been seeing my Dr there for many years and I have always received first class attention from Dr and staff. Very caring.' },
        { author: 'Max Aitkin', site: 'Garema', reviewerMeta: '', rating: 5, when: 'a day ago', isNew: true, text: null },
        { author: 'John McManus', site: 'Garema', reviewerMeta: '11 reviews', rating: 5, when: '4 days ago', isNew: true, text: 'Dr Barger is caring, insightful and a wonderful listener. What a gifted doctor.', ownerReply: 'Hi John, Dr Barger will be pleased to read this, especially the part about being a wonderful listener. Thank you for the review.' },
        { author: 'John chordata', site: 'Garema', reviewerMeta: '3 reviews', rating: 5, when: '6 days ago', isNew: true, text: 'Dr Donaghy is the best !', ownerReply: 'Thank you John for the review. We happen to agree about Dr Donaghy, and she\'s getting a copy of this today.' },
        { author: 'Alison Kay', site: 'Garema', reviewerMeta: '3 reviews', rating: 5, when: '6 days ago', isNew: true, text: 'Always have a very good experience, excellent care', ownerReply: 'Really appreciate the kind comment Alison. Cheers for the 5 stars!!' },
        { author: 'Leonie Ripper', site: 'Garema', reviewerMeta: '1 review', rating: 5, when: 'a week ago', isNew: true, text: 'I have been a patient since 2008! The care, the kindness and the service is exceptional', ownerReply: "Hi Leonie, since 2008! Thank you so much for the loyalty and the kind words. We'll make sure the team hears this." },
        { author: 'Susan Little', site: 'Garema', reviewerMeta: '2 reviews', rating: 5, when: 'a week ago', isNew: true, text: 'Lovely staff, appointments on time and I especially appreciate dr Katherine Simpson. Kind caring and knowledgeable.' },
      ],
      documentAudit: {
        labels: [
          'R46 (14 Jul)', 'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)', 'R63 (10 Nov)', 'R64 (17 Nov)',
        ],
        values: [719, 655, 877, 732, 775, 790, 774, 821, 819, 766, 783, 681, 479, 628, 579, 740, 917, 722, 785],
        note: null,
      },
    },

    // Report #65 — same screenshot-based process. Went back to "Most
    // relevant" sort by mistake this round (confirmed with Kenny: sort
    // by "Newest" going forward) — duplicates from Report #64 dropped as
    // usual. `rating`/`reviewCount` read directly off each clinic's own
    // screenshot again.
    65: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1333, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 410, rolling20Avg: 4.65, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.85, trend: 'increased' },
        { name: 'Garema Place Surgery', address: 'Florina Building, 1 Garema Pl, Canberra ACT 2601, Australia', rating: 4.1, reviewCount: 123, rolling20Avg: 4.85, trend: 'decreased' },
      ],
      weekReviews: [
        { author: 'Len Button', site: 'Crace', reviewerMeta: '3 reviews', rating: 5, when: '5 days ago', isNew: true, text: 'I had my annual skin check with Dr Kit Wong. He was very thorough and most professional. He explained everything to me a lovely gentle soul who reassured me my skin was in good shape apart from the normal sun spots. I would highly recommend Dr Wong to any patient looking for an excellent skin GP.', ownerReply: 'Hi Len, Dr Wong will be pleased to read this, especially the part about being a gentle soul. Thank you for the review.' },
        { author: 'Lauren M', site: 'Denman', reviewerMeta: '1 review', rating: 5, when: '2 days ago', isNew: true, text: null },
        { author: 'Tamem Merzadah', site: 'Lyneham', reviewerMeta: '8 reviews · 2 photos', rating: 5, when: '6 days ago', isNew: true, text: 'Very helpful', ownerReply: 'Thanks, Tamem.' },
        { author: 'Jane Graham', site: 'Garema', reviewerMeta: 'Local Guide · 72 reviews · 94 photos', rating: 5, when: '3 weeks ago', isNew: true, text: 'I saw Dr Peter Barger this morning and always extremely impressed. He was exceptionally thorough, taking the time to review my medical history and previous investigations. He listened carefully, explained everything clearly and never made … More' },
        { author: 'Neil Rodgers', site: 'Garema', reviewerMeta: '7 reviews', rating: 5, when: '13 hours ago', isNew: true, text: 'Dr Rachael Lay is knowledgeable, thorough, supportive, has great interpersonal skills and a lively sense of appropriate humour. Highly recommended.' },
        { author: 'Sean Macgillicuddy', site: 'Garema', reviewerMeta: '6 reviews', rating: 5, when: '19 hours ago', isNew: true, text: 'As a long-time patient at the surgery as both a father and not a father the doctors and the service are exceptional.' },
        { author: 'Sue Doyle', site: 'Garema', reviewerMeta: '1 review', rating: 5, when: 'a day ago', isNew: true, text: 'Very thorough and thoughtful interaction. I was sent a pre consult form to fill out prior, on arrival I was seen by the nurse. Dr Donaghy is very thorough and willing to listen and advise. She clearly outlined next steps. And was pleasant to deal with' },
        { author: 'Trent Winter-Perry', site: 'Garema', reviewerMeta: '', rating: 5, when: 'a day ago', isNew: true, text: null },
        { author: 'Janet Fabbri', site: 'Garema', reviewerMeta: '7 reviews · 4 photos', rating: 5, when: '2 days ago', isNew: true, text: 'The Doctors are thorough and caring. Excellent service' },
        { author: 'Liz & Mav Mackney', site: 'Garema', reviewerMeta: '4 reviews', rating: 4, when: '3 days ago', isNew: true, text: 'The practice is always friendly and the doctors are all helpful (Dr Barger), listen to concerns, offering good advice & treatments.' },
        { author: 'Lucy Kopp', site: 'Garema', reviewerMeta: 'Local Guide · 18 reviews · 3 photos', rating: 5, when: '4 days ago', isNew: true, text: "I've attended Garema Place Surgery for 3 years and they have always been fantastic! DR Peter Barger and DR Delaram Sadreddini are both fantastic doctors! They are both caring and the best at what they do! The receptionist staff are all … More", ownerReply: 'Hi Lucy, three years at Garema and a special mention for Lisa on the front desk is lovely to read. Dr Barger will be glad to see his name in there, and the reception team will enjoy this one. Thank you for the review.' },
      ],
      documentAudit: {
        labels: [
          'R47 (21 Jul)',
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)', 'R63 (10 Nov)', 'R64 (17 Nov)', 'R65 (24 Nov)',
        ],
        values: [655, 877, 732, 775, 790, 774, 821, 819, 766, 783, 681, 479, 628, 579, 740, 917, 722, 785, 784],
        note: null,
      },
    },

    // Report #66 — every clinic sorted by "Newest" this time. Repeats of
    // reviews already added in Reports #64/#65 dropped (Crace: Len Button,
    // John Gladwin; Denman: Lauren M, Michelle Searle; Lyneham: Tamem
    // Merzadah; Garema: Neil Rodgers, Sean Macgillicuddy, Sue Doyle, Trent
    // Winter-Perry, Janet Fabbri, Lucy Kopp). Also includes reviews from
    // before Report #65's snapshot that its "Most relevant" sort missed
    // (Crace: David Pereira through Alison Chandra; Garema: Jenni Oliver
    // onward) — included on Joshua's instruction. Only what was visible
    // in the screenshots is recorded: two Garema reviews whose star rating
    // was cut off ("S", Rosemary Clarke) are left out. Garema's rolling-20
    // = the 19 most recent visible 5-star reviews plus Liz & Mav Mackney's
    // 4 stars (from Report #65's own ordering) = 4.95.
    66: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1334, rolling20Avg: 5, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 410, rolling20Avg: 4.65, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.85, trend: 'unchanged' },
        { name: 'Garema Place Surgery', address: 'Florina Building, 1 Garema Pl, Canberra ACT 2601, Australia', rating: 4.2, reviewCount: 131, rolling20Avg: 4.95, trend: 'increased' },
      ],
      weekReviews: [
        { author: 'Jess C', site: 'Crace', reviewerMeta: '6 reviews', rating: 5, when: '3 days ago', isNew: true, text: null },
        { author: 'David Pereira', site: 'Crace', reviewerMeta: '1 review', rating: 5, when: 'a week ago', isNew: true, text: null, ownerReply: 'Appreciate the 5 stars David!' },
        { author: 'David Fernandez', site: 'Crace', reviewerMeta: '3 reviews', rating: 5, when: 'Edited a week ago', isNew: false, text: 'Dr Raymond Liu has been always a great support. Thank you', ownerReply: 'Thanks David, "always a great support" is a good thing to be known for, and Dr Liu is getting a copy of this today. Appreciate the review.' },
        { author: 'Patricia Duzevich', site: 'Crace', reviewerMeta: '2 reviews', rating: 5, when: 'a week ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars Patricia!' },
        { author: 'Paul Gordon', site: 'Crace', reviewerMeta: '5 reviews', rating: 5, when: 'a week ago', isNew: true, text: 'Timeliness and ease of booking. Great staff', ownerReply: "Thank you Paul for the review. Easy booking and on-time appointments are what we're after, so we'll keep it up." },
        { author: 'Alison Chandra', site: 'Crace', reviewerMeta: '2 reviews', rating: 5, when: 'a week ago', isNew: true, text: 'Polite, efficient and friendly reception staff. Excellent and highly skilled service from Dr Ian Chan and RN Micah. Thank you all.', ownerReply: "Hi Alison, polite, efficient reception and skilled care from Dr Chan and Micah is the combination we're after, so it's good to hear you got all of it. Thank you for the review, and for the thanks to the whole team." },
        { author: 'Trish Dyer', site: 'Garema', reviewerMeta: '', rating: 5, when: '2 hours ago', isNew: true, text: null },
        { author: 'Luisa Capezio', site: 'Garema', reviewerMeta: 'Local Guide · 17 reviews · 3 photos', rating: 5, when: 'a day ago', isNew: true, text: 'Considered, well informed and also empathetic.', ownerReply: 'Thank you for the kind words, Luisa.' },
        { author: 'Alicia Keers', site: 'Garema', reviewerMeta: '1 review', rating: 5, when: '3 days ago', isNew: true, text: null },
        { author: 'Felix MacNeill', site: 'Garema', reviewerMeta: '4 reviews', rating: 5, when: '4 days ago', isNew: true, text: "As ever, I was very happy with every aspect of my appointment at Garema Place Surgery. I would definitely recommend this as one of Canberra's best GP practices." },
        { author: 'Tania Baker', site: 'Garema', reviewerMeta: '4 reviews', rating: 5, when: '4 days ago', isNew: true, text: 'Felicity is fantastic! Very thorough, calm and an amazing doctor' },
        { author: 'SQS MHH', site: 'Garema', reviewerMeta: '5 reviews · 2 photos', rating: 5, when: '4 days ago', isNew: true, text: "Dr Donaghy is respectful, kind and engenders extreme confidence that she is treating you knowledgeably and efficiently. She is extremely experienced and she's whip-smart. She's what GP is meant to be. And her …" },
        { author: 'Jen Van Lennep', site: 'Garema', reviewerMeta: '8 reviews', rating: 5, when: '4 days ago', isNew: true, text: 'I saw Dr Felicity Donaghy today and as always thorough, friendly and professional Simply the best' },
        { author: "Larry O'Loughlin", site: 'Garema', reviewerMeta: 'Local Guide · 61 reviews · 41 photos', rating: 5, when: 'a week ago', isNew: true, text: 'Luckily perhaps, but I got a short notice appointment through the AMSconnect app and it all went swimmingly. Good location with lift or stairs to first floor level and counter staff are fast, efficient, courteous and friendly. Doctors are … More' },
        { author: 'Jazz Smith', site: 'Garema', reviewerMeta: '2 reviews · 2 photos', rating: 5, when: 'a week ago', isNew: true, text: null, ownerReply: 'Appreciate the 5 stars Jazz!' },
        { author: 'Jenni Oliver', site: 'Garema', reviewerMeta: 'Local Guide · 17 reviews · 2 photos', rating: 5, when: 'a week ago', isNew: true, text: 'Friendly professional doctors. I feel my health is in good care.', ownerReply: "Thank you Jenni for the review. Knowing you feel your health is in good care is what we're after, so we'll keep it up." },
        { author: 'Nick Harvey', site: 'Garema', reviewerMeta: '1 review', rating: 5, when: 'a week ago', isNew: true, text: 'Very caring. They are upstairs but there is a lift. Lovely atmosphere for a doctor.', ownerReply: 'Thanks Nick, glad the lift got you up easily and that the atmosphere felt calm. Appreciate the review.' },
        { author: 'Katie S', site: 'Garema', reviewerMeta: '12 reviews', rating: 5, when: 'a week ago', isNew: true, text: 'Always very proactive and thoughtful medical care by Dr Felicity Donaghy at Garema Place.', ownerReply: "Hi Katie, proactive and thoughtful is the standard we want from every consult, so it's good to hear Dr Donaghy is delivering that for you at Garema. Thanks for taking the time to review us." },
        { author: 'Sharyn Strawford', site: 'Garema', reviewerMeta: '', rating: 5, when: 'a week ago', isNew: true, text: null, ownerReply: 'Thanks for the 5 stars Sharyn!' },
      ],
      documentAudit: {
        labels: [
          'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)', 'R63 (10 Nov)', 'R64 (17 Nov)', 'R65 (24 Nov)', 'R66 (1 Dec)',
        ],
        values: [877, 732, 775, 790, 774, 821, 819, 766, 783, 681, 479, 628, 579, 740, 917, 722, 785, 784, 878],
        // Read from Care GP Samantha's Document Audit page (default 7-day
        // range, 24 Nov – 1 Dec): the "Imported" total (878), matching the
        // chart's "Imported document volume" caption — not the 1,117 total,
        // which also counts 239 deleted documents. Confirmed with Joshua.
        note: null,
      },
    },

    // Report #67 — every clinic sorted by "Newest" in Google Maps (Chrome,
    // signed in), 8 Dec 2026. New reviews are those above the first two
    // consecutive reviews already recorded in Report #66. Crace's Prabha
    // Sharma review is an edited older review (last recorded long ago).
    // Lyneham had no new reviews; its rolling-20 is kept at 4.85 at
    // Joshua's request (today's Newest order gives 4.80). Every figure
    // confirmed with Joshua.
    67: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1340, rolling20Avg: 4.95, trend: 'decreased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 411, rolling20Avg: 4.65, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.85, trend: 'unchanged' },
        { name: 'Garema Place Surgery', address: 'Florina Building, 1 Garema Pl, Canberra ACT 2601, Australia', rating: 4.2, reviewCount: 137, rolling20Avg: 5, trend: 'increased' },
      ],
      weekReviews: [
        { author: "jodie umback", site: 'Crace', reviewerMeta: "5 reviews", rating: 5, when: '2 hours ago', isNew: true, text: null },
        { author: "Leonard Scott", site: 'Crace', reviewerMeta: "1 review", rating: 5, when: '3 days ago', isNew: true, text: "As always, professional and friendly.", ownerReply: "Thanks, Leonard. We appreciate your encouraging words." },
        { author: "Prabha Sharma", site: 'Crace', reviewerMeta: "7 reviews", rating: 5, when: 'Edited 4 days ago', isNew: false, text: "I am going here from the time it is open and always had a nice experience. Dr Beuth is my GP and she is the most caring person I ever met,she goes out of her way to help. I am very lucky to have such a beautiful Dr.", ownerReply: "Coming back to say it again means a lot, Prabha. Dr Beuth going out of her way for you is what we hope every patient gets, and it's lovely to know you've been with us since the doors opened." },
        { author: "C F", site: 'Crace', reviewerMeta: "Local Guide · 6 reviews", rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: "Thanks, C F." },
        { author: "Guy Thomson", site: 'Crace', reviewerMeta: "5 reviews", rating: 5, when: '5 days ago', isNew: true, text: "Dr Ian Chan was friendly and efficient. I always enjoy going to this practice. They are super busy but always polite and cheerful.", ownerReply: "Thanks, Guy. We think Ian is great, too. Thanks for the kind words regarding our service." },
        { author: "Mark Eyles", site: 'Crace', reviewerMeta: "", rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: "Thanks, Mark." },
        { author: "Miporn Sorn", site: 'Crace', reviewerMeta: "", rating: 4, when: '6 days ago', isNew: true, text: null, ownerReply: "Thanks, Miporn." },
        { author: "Jake Helgs", site: 'Denman', reviewerMeta: "6 reviews · 2 photos", rating: 5, when: '3 days ago', isNew: true, text: null, ownerReply: "Thanks, Jake." },
        { author: "Patrick Bordier", site: 'Garema', reviewerMeta: "", rating: 5, when: '2 hours ago', isNew: true, text: null },
        { author: "Richard", site: 'Garema', reviewerMeta: "9 reviews", rating: 5, when: '19 hours ago', isNew: true, text: "The Garema Surgery is very well managed, with an efficient reception team and nursing staff. I barely had to wait, and I was very impressed with Dr Rachael Lay. She immediately puts you at ease with an appropriate sense of humour that helps you forget you’re at the doctor’s. She listens, shows empathy and is knowledgeable. I felt valued as a person, not just a name on the appointment list. I highly recommend the Garema Surgery and Dr Lay." },
        { author: "Justin Ray", site: 'Garema', reviewerMeta: "8 reviews", rating: 5, when: '3 days ago', isNew: true, text: null, ownerReply: "Thanks, Justin." },
        { author: "Janelle Stacey", site: 'Garema', reviewerMeta: "4 reviews", rating: 5, when: '4 days ago', isNew: true, text: "On time, excellent service", ownerReply: "Appreciate the kind comments Janelle! Thank you for the 5 stars." },
        { author: "Jane Thomson", site: 'Garema', reviewerMeta: "4 reviews", rating: 5, when: '4 days ago', isNew: true, text: "Lovely doctor. Knows her stuff. Easy to talk to. Very happy with my appointment", ownerReply: "Thanks, Jane. Would you mind letting us know which doctor?" },
        { author: "Christine Goodwin", site: 'Garema', reviewerMeta: "1 review", rating: 5, when: '6 days ago', isNew: true, text: null, ownerReply: "Thanks, Christine." },
      ],
      documentAudit: {
        labels: [
          'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)', 'R63 (10 Nov)', 'R64 (17 Nov)', 'R65 (24 Nov)', 'R66 (1 Dec)', 'R67 (8 Dec)',
        ],
        values: [732, 775, 790, 774, 821, 819, 766, 783, 681, 479, 628, 579, 740, 917, 722, 785, 784, 878, 722],
        // Read from Care GP Samantha's Document Audit page (default 7-day
        // range, 1 Dec – 8 Dec): the "Imported" total (722) — not the 983
        // total, which also counts 236 deleted and 25 reviewing documents.
        // Confirmed with Joshua.
        note: null,
      },
    },

    // Report #68 — every clinic sorted by "Newest" in Google Maps (signed in),
    // 15 Dec 2026. New reviews are those above the reviews already recorded
    // in Report #67 (overlap proven for all four clinics). Steve Hart (Crace)
    // and Joan Dickinson (Denman) are edited older reviews. Lyneham had no
    // new reviews, so its rolling-20 stays at last report's 4.85 (today's
    // Newest order would give 4.80), as agreed for #67. Owner replies are as
    // they showed when the reviews were re-read. Every figure confirmed with
    // Joshua.
    68: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1349, rolling20Avg: 4.9, trend: 'decreased' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 413, rolling20Avg: 4.75, trend: 'increased' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.85, trend: 'unchanged' },
        { name: 'Garema Place Surgery', address: 'Florina Building, 1 Garema Pl, Canberra ACT 2601, Australia', rating: 4.2, reviewCount: 142, rolling20Avg: 5, trend: 'unchanged' },
      ],
      weekReviews: [
        { author: "Yvonne Hutchison", site: 'Crace', reviewerMeta: "4 reviews · 3 photos", rating: 5, when: '2 hours ago', isNew: true, text: "First time at this practice and I was very impressed.  The reception staff were very helpful and Dr Thorne was very attentive and  informative. As a newcomer to the ACT, I believe I've found my practice." },
        { author: "Nick Sorohan", site: 'Crace', reviewerMeta: "Local Guide · 24 reviews", rating: 5, when: '21 hours ago', isNew: true, text: "Had a skin checkup by Dr Ian Chan.  He was very thorough and courteous. Checked every skin spot carefully and I have great confidence in his ability.", ownerReply: "Hi Nick, thanks for the kind words. Would you be kind enough to copy/paste your words here? https://g.page/r/CdRC4oxLCs8eEBM/review" },
        { author: "Alex Tricolas", site: 'Crace', reviewerMeta: "5 reviews · 11 photos", rating: 5, when: '22 hours ago', isNew: true, text: null },
        { author: "Mel Skeates", site: 'Crace', reviewerMeta: "11 reviews", rating: 5, when: '2 days ago', isNew: true, text: "Big sized clinic with great drs. Has a nurse on-site also for vaccinations and rooms for small procedures eg mole removals." },
        { author: "Bob Perrin", site: 'Crace', reviewerMeta: "1 review", rating: 5, when: '4 days ago', isNew: true, text: null },
        { author: "Scott lilley", site: 'Crace', reviewerMeta: "10 reviews", rating: 5, when: '4 days ago', isNew: true, text: null },
        { author: "anu radhakrishnan", site: 'Crace', reviewerMeta: "1 review · 1 photo", rating: 5, when: '4 days ago', isNew: true, text: null, ownerReply: "Appreciate the 5 stars Anu! Cheers!!" },
        { author: "Andrew Jones", site: 'Crace', reviewerMeta: "", rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: "Thanks for the 5 stars Andrew! Appreciate it. :)" },
        { author: "Ella Noble", site: 'Crace', reviewerMeta: "", rating: 5, when: '5 days ago', isNew: true, text: null, ownerReply: "Ella! Thank you for the 5 stars. We're so happy!" },
        { author: "Steve Hart", site: 'Crace', reviewerMeta: "3 reviews", rating: 4, when: 'Edited a week ago', isNew: false, text: "Up to the usual professional standard", ownerReply: "Thanks Steve, \"the usual professional standard\" is exactly what we aim to deliver every visit. Good to know it's holding up for you. Appreciate!" },
        { author: "Fiona Stevens", site: 'Denman', reviewerMeta: "13 reviews · 1 photo", rating: 5, when: '20 hours ago', isNew: true, text: "Friendly staff, clean and modern reception area, the doctor I saw (Dr Chi So)was extremely professional and helpful.", ownerReply: "Thanks Fiona, a clean, modern reception and a friendly front desk are a good start to a visit. Dr So being professional and helpful is the follow through. Glad it all came together for you." },
        { author: "Joan Dickinson", site: 'Denman', reviewerMeta: "5 reviews", rating: 5, when: 'Edited 4 days ago', isNew: false, text: "Excellent.Dr James Manly is the best Doctor, I have had the fortune to meet..Still the best!", ownerReply: "Twice now, and still \"the best.\" Dr Manley has a loyal fan in you, Joan. Thanks for coming back to say it again." },
        { author: "Nigel Peckham", site: 'Denman', reviewerMeta: "8 reviews · 3 photos", rating: 4, when: '5 days ago', isNew: true, text: "Professional practice but prone to delays with appointments", ownerReply: "Thanks Nigel, we appreciate the honest feedback. Waiting past your appointment time is frustrating, and we're sorry it has happened. We're glad the care itself has been professional, and we'd like to keep working on the timing." },
        { author: "Karl Miller", site: 'Garema', reviewerMeta: "1 review", rating: 5, when: '20 hours ago', isNew: true, text: null },
        { author: "Sabine at Turner", site: 'Garema', reviewerMeta: "", rating: 5, when: 'a day ago', isNew: true, text: "All diagnosis is spot on - all medical help is quick and targeted, thoroughly backed up with newest research. Very nice and attentive doctors and staff, every one of them. Happy with them for now more than two decades." },
        { author: "Barbara Bankovsky", site: 'Garema', reviewerMeta: "1 review", rating: 5, when: 'a day ago', isNew: true, text: "Excellent service. Very proactive." },
        { author: "Sally Bee", site: 'Garema', reviewerMeta: "5 reviews · 1 photo", rating: 5, when: '6 days ago', isNew: true, text: "Exceptional GP practice!", ownerReply: "Thanks for the kind words Sally! Appreciate the 5 stars!!" },
        { author: "Robyn Bryant", site: 'Garema', reviewerMeta: "Local Guide · 7 reviews · 6 photos", rating: 5, when: 'a week ago', isNew: true, text: "I can't speak highly enough about this, kind, professional and immaculate practice. I am an 83 year old patient of many years standing and I believe my excellent health and well being are due in no small part to their GP's sound advice, expertise and patient advocacy. The ancillary and clerical staff are faultless as well - always patient, respectful and jolly.\nI count myself very lucky to have access to this group of supporters. Thank you Garema.", ownerReply: "Many years of patient advocacy and \"jolly\" admin staff is a lovely combination to be remembered for, Robyn. Thank you for being part of the Garema family, and for such kind words." },
      ],
      documentAudit: {
        labels: [
          'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
          'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)', 'R63 (10 Nov)', 'R64 (17 Nov)', 'R65 (24 Nov)', 'R66 (1 Dec)', 'R67 (8 Dec)', 'R68 (15 Dec)',
        ],
        values: [775, 790, 774, 821, 819, 766, 783, 681, 479, 628, 579, 740, 917, 722, 785, 784, 878, 722, 700],
        // Read from Care GP Samantha's Document Audit page (default 7-day
        // range, 8 Dec – 15 Dec): the "Imported" total (700: Uploader 265,
        // Email 378, Manual 57) — not the 919 total, which also counts 187
        // deleted and 32 reviewing documents. Confirmed with Joshua.
        note: null,
      },
    },

    // Report #69 — every clinic sorted by "Newest" in Google Maps (signed in),
    // 22 Dec 2026. New reviews are those above the reviews already recorded
    // in Report #68 (overlap proven for all four clinics). Crace's Graeme
    // Pound, Patricia Duzevich and Graeme Lindner reviews are edited, but
    // none was recorded in #67 or #68, so they count as new (Duzevich last
    // appeared in #66). Denman's reviewer "Megan Wright" is recorded as shown.
    // Lyneham had no new reviews, so its rolling-20 stays at last report's
    // 4.85 (today's Newest order would give 4.80). Owner replies are as they
    // showed when the reviews were read. Every figure confirmed with Joshua.
    69: {
      clinics: [
        { name: 'YourGP@Crace', address: '5 Baratta St, Crace ACT 2911, Australia', rating: 4.8, reviewCount: 1348, rolling20Avg: 4.9, trend: 'unchanged' },
        { name: 'YourGP@Denman', address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia', rating: 4.8, reviewCount: 414, rolling20Avg: 4.75, trend: 'unchanged' },
        { name: 'YourGP@Lyneham', address: '62 Brigalow St, Lyneham ACT 2602, Australia', rating: 4.8, reviewCount: 236, rolling20Avg: 4.85, trend: 'unchanged' },
        { name: 'Garema Place Surgery', address: 'Florina Building, 1 Garema Pl, Canberra ACT 2601, Australia', rating: 4.3, reviewCount: 148, rolling20Avg: 4.95, trend: 'decreased' },
      ],
      weekReviews: [
        { author: "Graeme Pound", site: 'Crace', reviewerMeta: "2 reviews", rating: 5, when: 'Edited 4 days ago', isNew: true, text: null, ownerReply: "Hi Graeme! Thank you for the 3-time 5-star review!!!! We really appreciate it. :)" },
        { author: "Patricia Duzevich", site: 'Crace', reviewerMeta: "2 reviews", rating: 5, when: 'Edited 4 days ago', isNew: true, text: null, ownerReply: "Thank you for taking the time to leave us with another 5 star rating Patricia!" },
        { author: "Graeme Lindner", site: 'Crace', reviewerMeta: "2 reviews", rating: 5, when: 'Edited 5 days ago', isNew: true, text: "My doctor was very thorough and understanding including some suggestions for alternate treatments for my condition.", ownerReply: "Thanks Graeme, being thorough and open to alternative treatments is a good combination in a GP, and we're glad your doctor offered both. Good to know the visit left you feeling understood." },
        { author: "Megan Wright", site: 'Denman', reviewerMeta: "Local Guide · 19 reviews · 5 photos", rating: 5, when: '6 days ago', isNew: true, text: null, ownerReply: "So kind to give a 5-star review. Thanks!" },
        { author: "Branka Brkic", site: 'Garema', reviewerMeta: "", rating: 5, when: '18 hours ago', isNew: true, text: "I saw Dr Felicity Donoghy this morning and always very impressed. I’ve been seeing Dr Donoghy over 15 years in the same surgery. She is very thorough and willing to listen and give the best advice. She clearly outlined next steps and was pleasant to deal with. The Garema Surgery is very well managed with an efficient reception team and nursing staff. I have always been able to get an appointment if I urgently need one. I feel very lucky to be in this practice. I can’t recommend this practice higly enough.", ownerReply: "Fifteen years with Dr Donaghy is a long run, Branka, and we're glad it's still going so well. Thanks for the kind words about the Garema reception and nursing team too." },
        { author: "Paul Davies", site: 'Garema', reviewerMeta: "8 reviews", rating: 5, when: '21 hours ago', isNew: true, text: "Dr Lay was very professional and personable and I was more than happy with the service she gave.", ownerReply: "Hi Paul, thank you for the lovely feedback about Dr Lay. We're so glad you were happy with your visit, and we'll pass your comments on to her." },
        { author: "Peter Kirubaithilakan", site: 'Garema', reviewerMeta: "7 reviews", rating: 5, when: '3 days ago', isNew: true, text: "Good Doctor and professional service. Trustworthy doctors. Thanks for your service.", ownerReply: "Thanks Peter, trustworthy is a big word for a doctor to earn, so we're glad you feel that about the team. Appreciate you taking the time to write." },
        { author: "Margaret Moore", site: 'Garema', reviewerMeta: "", rating: 4, when: '3 days ago', isNew: true, text: null, ownerReply: "Hi Margaret! Appreciate that you took the time to leave us a rating. Thank you so much!" },
        { author: "Graeme", site: 'Garema', reviewerMeta: "Local Guide · 72 reviews", rating: 5, when: 'Edited 4 days ago', isNew: true, text: "All doctors who I’ve seen here over the years have been excellent and thoroughly professional and supportive. They all listened to my exact issues and did so with the utmost care. The Telehealth services provided are outstanding as well, doctor Daniel Mogg was fantastic and caring.", ownerReply: "Dr Mogg gets to enjoy the new part of this one, Graeme. Thanks for coming back to add the telehealth and his name, and for sticking with us all these years." },
        { author: "Steve Clarke", site: 'Garema', reviewerMeta: "12 reviews · 2 photos", rating: 5, when: '5 days ago', isNew: true, text: "I’ve been going to Gareema Surgery for over 26 years and have seen a range of doctors over that time. I have great faith in the care they have given me and have always fitted me in, in an emergency. Thankyou", ownerReply: "26 years is a long stretch, Steve, so thank you for trusting us with your care for that long. We're glad the Garema team has always found a spot for you when it was urgent." },
        { author: "Michelle McLean", site: 'Garema', reviewerMeta: "1 review", rating: 5, when: '5 days ago', isNew: true, text: "Dr Donahy is a very experienced and excellent doctor", ownerReply: "Dr Donaghy gets to enjoy this one, Michelle. \"Very experienced\" is a fair description, and we're glad you've found that for yourself. Thanks for taking the time to write." },
      ],
      documentAudit: {
        labels: [
          'R51 (18 Aug)', 'R52 (25 Aug)', 'R53 (1 Sep)',
          'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)', 'R63 (10 Nov)', 'R64 (17 Nov)', 'R65 (24 Nov)', 'R66 (1 Dec)', 'R67 (8 Dec)', 'R68 (15 Dec)', 'R69 (22 Dec)',
        ],
        values: [790, 774, 821, 819, 766, 783, 681, 479, 628, 579, 740, 917, 722, 785, 784, 878, 722, 700, 687],
        // Read from Care GP Samantha's Document Audit page (default 7-day
        // range, 15 Dec – 22 Dec): the "Imported" total (687: Uploader 322,
        // Email 329, Manual 36) — not the 908 total, which also counts 182
        // deleted and 28 reviewing documents. Confirmed with Joshua.
        note: null,
      },
    },
  };
})();
