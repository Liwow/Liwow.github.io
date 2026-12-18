---
permalink: /
layout: profile
redirect_from:
  - /about/
  - /about.html
---

<h1 class="main-heading"><strong>{{ site.author.name }}</strong></h1>
<div class="profile-intro">
  <img src="{{ site.author.avatar }}" alt="{{ site.author.name }}" width="125" height="125">
  <div>
    <p>I am a first-year PhD student in the School of Computer Science and Engineering at Southeast University, advised by <a href="https://wanyuanwang.github.io/" target="_blank" rel="noopener">Wanyuan Wang</a>.</p>
    <p>My research interests are <strong>data-centric training for LLM agents</strong> (including data synthesis) and <strong>LLMs for operations research</strong>.</p>
    <b>GitHub:</b> <a href="https://github.com/{{ site.author.github }}" target="_blank" rel="noopener">@{{ site.author.github }}</a> · <a href="https://scholar.google.com.hk/citations?user=olYumuUAAAAJ&amp;hl=zh-CN" target="_blank" rel="noopener">Google Scholar</a> · <details class="cv-picker">
      <summary>CV</summary>
      <a href="/assets/cv/resume-zh.pdf?v=f14cf8c7" hreflang="zh" target="_blank" rel="noopener">中文</a> ·
      <a href="/assets/cv/resume-en.pdf?v=ebaa9f3b" hreflang="en" target="_blank" rel="noopener">English</a>
    </details>
  </div>
</div>

## Research Experience

- 2026.07–Present | **Meituan, LongCat Team**<br>
  – Research Intern on **Reasoning & Alignment of Foundation Models**

- 2025.11–2026.04 | **Alibaba, AI DATA**<br>
  – Research Intern on Data & PRM

- 2025.02–2025.08 | **Huawei, 2012**<br>
  – Research Intern on **LLMs for Operations Research**

## Technical Reports

<div class="entry">
  <div><a href="https://longcat.ai/blog/longcat-2.5/" target="_blank" rel="noopener">LongCat-2.5: Native Multimodality for Agentic Tasks</a><br>Meituan, LongCat Team</div>
  <img class="entry-art" alt="LongCat-2.5 results on code and general agent benchmarks" src="/images/longcat-2.5-agent-benchmarks.png">
</div>

<h2 id="selected-work">Selected Works <small>(<a href="https://scholar.google.com.hk/citations?user=olYumuUAAAAJ&amp;hl=zh-CN" target="_blank" rel="noopener">Full list</a>)</small></h2>

{% include selected-blogs.html %}

{% include selected-papers.html %}
