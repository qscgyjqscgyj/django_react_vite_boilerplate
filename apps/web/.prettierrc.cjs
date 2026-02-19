module.exports = {
    semi: true,
    arrowParens: "always",
    bracketSameLine: false,
    bracketSpacing: true,
    singleQuote: false,
    trailingComma: "all",
    tabWidth: 4,
    printWidth: 120,
    overrides: [
        {
            files: ["*.yaml", "*.json"],
            options: {
                tabWidth: 2,
            },
        },
    ],
};
