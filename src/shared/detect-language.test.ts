import { describe, expect, it } from "bun:test";
import { detectLanguage } from "./detect-language";

describe("detectLanguage", () => {
  it("should detect typescript files", () => {
    expect(detectLanguage("file.ts")).toBe("typescript");
    expect(detectLanguage("component.tsx")).toBe("typescript");
  });

  it("should detect javascript files", () => {
    expect(detectLanguage("script.js")).toBe("javascript");
    expect(detectLanguage("component.jsx")).toBe("javascript");
  });

  it("should detect common programming languages", () => {
    expect(detectLanguage("data.json")).toBe("json");
    expect(detectLanguage("readme.md")).toBe("markdown");
    expect(detectLanguage("style.css")).toBe("css");
    expect(detectLanguage("page.html")).toBe("html");
    expect(detectLanguage("script.py")).toBe("python");
    expect(detectLanguage("query.sql")).toBe("sql");
    expect(detectLanguage("config.yaml")).toBe("yaml");
    expect(detectLanguage("data.xml")).toBe("xml");
    expect(detectLanguage("script.sh")).toBe("shell");
  });

  it("should handle case insensitivity", () => {
    expect(detectLanguage("FILE.TS")).toBe("typescript");
    expect(detectLanguage("Script.Py")).toBe("python");
  });

  it("should handle files with multiple dots", () => {
    expect(detectLanguage("foo.test.ts")).toBe("typescript");
    expect(detectLanguage("archive.tar.gz")).toBe("plaintext"); // .gz is not in map
    expect(detectLanguage("style.min.css")).toBe("css");
  });

  it("should fallback to plaintext for files without extension", () => {
    expect(detectLanguage("README")).toBe("plaintext");
    expect(detectLanguage("makefile")).toBe("plaintext");
    expect(detectLanguage("Dockerfile")).toBe("plaintext"); // Dockerfile typically has no extension
  });

  it("should handle dotfiles", () => {
    expect(detectLanguage(".gitignore")).toBe("plaintext");
    expect(detectLanguage(".env")).toBe("plaintext");
    expect(detectLanguage(".editorconfig")).toBe("plaintext"); // not in map
  });

  it("should fallback to plaintext for unknown extensions", () => {
    expect(detectLanguage("image.png")).toBe("plaintext");
    expect(detectLanguage("document.pdf")).toBe("plaintext");
    expect(detectLanguage("unknown.xyz")).toBe("plaintext");
  });

  it("should handle full paths", () => {
    expect(detectLanguage("/src/components/Button.tsx")).toBe("typescript");
    expect(detectLanguage("C:\\Users\\User\\Project\\main.py")).toBe("python");
  });
});
