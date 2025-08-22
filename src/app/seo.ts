export const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Elyrax",
    url: "https://elyrax.flyingdarkdev.in/",
    logo: "https://elyrax.flyingdarkdev.in/favicon.ico",
    sameAs: [
        "https://github.com/gauravyad12/elyraxlabz",
        "https://twitter.com/DarkDev064",
        "https://www.linkedin.com/in/gaurav-kumar-yadav",
    ],
};

export const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
        {
            "@type": "Question",
            name: "What kinds of things can I design with Elyrax?",
            acceptedAnswer: {
                "@type": "Answer",
                text: "You can prototype, ideate, and create websites from scratch with Elyrax",
            },
        },
        {
            "@type": "Question",
            name: "Why would I use Elyrax?",
            acceptedAnswer: {
                "@type": "Answer",
                text: "When you design in Elyrax you design in the real product – in other words, the source of truth. Other products are great for ideating, but Elyrax is the only one that lets you design with the existing product and the only one that translates your designs to code instantly.",
            },
        },
        {
            "@type": "Question",
            name: "Who owns the code that I write with Elyrax?",
            acceptedAnswer: {
                "@type": "Answer",
                text: "The code you make with Elyrax is all yours. Your code is written locally directly to your files, and isn't hosted off your device.",
            },
        },
    ],
};
