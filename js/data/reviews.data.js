/*
  Reviews & Trends — data module (Phase 1: static, hand-extracted from
  Report #55, 16 Sep 2026).
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};

  window.DASHBOARD_DATA.reviews = {
    clinics: [
      {
        name: 'YourGP@Crace',
        address: '5 Baratta St, Crace ACT 2911, Australia',
        rating: 4.8,
        reviewCount: 1285,
        rolling20Avg: 4.8,
        trend: 'unchanged',
      },
      {
        name: 'YourGP@Denman',
        address: '1B Felstead Vis, Denman Prospect ACT 2611, Australia',
        rating: 4.8,
        reviewCount: 399,
        rolling20Avg: 4.85,
        trend: 'unchanged',
      },
      {
        name: 'YourGP@Lyneham',
        address: '62 Brigalow St, Lyneham ACT 2602, Australia',
        rating: 4.8,
        reviewCount: 236,
        rolling20Avg: 4.8,
        trend: 'unchanged',
      },
    ],

    weekReviews: [
      {
        author: 'Diane Bray',
        reviewerMeta: '1 review',
        rating: 5,
        when: '15 hours ago',
        isNew: true,
        text: 'Dr Julie is always supportive and thorough. Staff at reception welcoming the respectful',
      },
      {
        author: 'Jo Berry',
        reviewerMeta: '1 review',
        rating: 5,
        when: '16 hours ago',
        isNew: true,
        text: null,
      },
      {
        author: 'Kendall Morrison',
        reviewerMeta: '2 reviews',
        rating: 5,
        when: 'a day ago',
        isNew: true,
        text: null,
      },
      {
        author: 'Annh Pacar',
        reviewerMeta: 'Local Guide · 16 reviews',
        rating: 5,
        when: '5 days ago',
        isNew: true,
        text: 'I loved the building, the clinic is very clean and tidy, all the receptionists are very friendly and very helpful. The doctor that I went to see is very knowledgeable, kind and very professional. I really loved my experience over YourGP@Crace.',
      },
      {
        author: 'Jordyn Singh',
        reviewerMeta: 'Local Guide · 9 reviews · 50 photos',
        rating: 5,
        when: '6 days ago',
        isNew: true,
        text: null,
      },
      {
        author: 'Harry Trivedi',
        reviewerMeta: 'Local Guide · 4 reviews · 22 photos',
        rating: 5,
        when: 'a day ago',
        isNew: true,
        text: null,
      },
    ],

    documentAudit: {
      labels: [
        'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)',
        'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)',
        'R47 (21 Jul)', 'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)',
        'R52 (25 Aug)', 'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)',
      ],
      values: [596, 612, 709, 617, 783, 835, 778, 683, 669, 719, 655, 732, 775, 790, 774, 821, 819, 877, 766],
      note: 'Imported document volume. Older reports (e.g. Report #36) additionally break this down by upload method (Samantha Uploader / Email / Manual) — not carried into this trend in Phase 1.',
    },
  };
})();
