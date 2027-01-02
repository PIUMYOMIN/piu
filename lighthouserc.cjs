/** @type {import('@lhci/cli/src/types/lighthouserc').Lighthouserc} */
module.exports = {
  ci: {
    collect: {
      numberOfRuns: 1,
      settings: {
        preset: "desktop",
      },
    },
    assert: {
      assertions: {
        // Public route metadata failures block the SEO audit.
        "categories:seo": ["error", { minScore: 0.95 }],
        canonical: ["error", { minScore: 1 }],
        "document-title": ["error", { minScore: 1 }],
        "meta-description": ["error", { minScore: 1 }],
        "crawlable-anchors": ["warn", { minScore: 0.9 }],
        "categories:accessibility": ["warn", { minScore: 0.8 }],
        "categories:best-practices": ["warn", { minScore: 0.8 }],
        "categories:performance": ["warn", { minScore: 0.5 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: ".lhci",
    },
  },
};

