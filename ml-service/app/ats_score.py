import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer, util

SKILLS_DB = [
    "python", "java", "c", "c++", "c#", "javascript", "typescript", "go", "golang", "rust",
    "kotlin", "swift", "php", "ruby", "scala", "r", "matlab", "bash", "powershell", "groovy",
    "objective-c", "dart", "haskell", "elixir", "fortran", "assembly",
    "html", "html5", "css", "css3", "sass", "less", "bootstrap", "tailwind css",
    "material ui", "chakra ui", "bulma",
    "react", "reactjs", "next.js", "nextjs", "vue", "vue.js", "nuxt.js", "angular",
    "svelte", "redux", "redux toolkit", "mobx", "zustand",
    "webpack", "vite", "parcel", "babel", "eslint", "prettier",
    "nodejs", "express", "express.js", "nestjs", "spring", "spring boot", "spring mvc",
    "django", "flask", "fastapi", "laravel", "ruby on rails", "rails",
    "asp.net", "asp.net core", ".net core", ".net", "phoenix", "play framework",
    "android", "android studio", "kotlin android", "java android",
    "ios", "swift ios", "react native", "flutter", "dart flutter", "xamarin",
    "ionic", "cordova",
    "mysql", "postgresql", "sqlite", "oracle", "mariadb", "sql server",
    "db2", "cockroachdb",
    "mongodb", "redis", "cassandra", "dynamodb", "neo4j", "couchdb",
    "firebase firestore", "realtime database",
    "elasticsearch", "solr", "opensearch", "algolia",
    "aws", "amazon web services", "gcp", "google cloud platform", "azure",
    "digitalocean", "linode", "heroku", "vercel", "netlify", "firebase",
    "aws ec2", "aws s3", "aws lambda", "aws rds", "aws cloudformation",
    "aws dynamodb", "aws cloudwatch", "aws iam", "aws api gateway",
    "google compute engine", "cloud functions", "bigquery", "cloud run",
    "docker", "docker compose", "kubernetes", "helm", "terraform", "ansible",
    "puppet", "chef", "vagrant",
    "jenkins", "github actions", "gitlab ci", "circleci", "travis ci",
    "ci/cd pipelines",
    "apache spark", "hadoop", "hdfs", "mapreduce", "kafka", "apache kafka",
    "apache airflow", "databricks", "flink", "beam",
    "snowflake", "redshift", "bigquery", "data warehouse", "etl", "elt",
    "machine learning", "deep learning", "data science", "nlp",
    "computer vision", "reinforcement learning", "supervised learning",
    "unsupervised learning", "feature engineering", "model deployment",
    "tensorflow", "keras", "pytorch", "scikit-learn", "xgboost", "lightgbm",
    "catboost", "statsmodels",
    "generative ai", "large language models", "llm", "prompt engineering",
    "langchain", "llamaindex", "rag", "vector databases",
    "openai api", "huggingface", "transformers", "stable diffusion",
    "pandas", "numpy", "matplotlib", "seaborn", "plotly", "excel",
    "power bi", "tableau", "looker",
    "hive", "impala", "delta lake", "lakehouse",
    "rest api", "restful api", "graphql", "grpc", "soap", "webhooks",
    "microservices", "monolithic architecture", "event driven architecture",
    "service oriented architecture", "serverless architecture",
    "api gateway", "service mesh",
    "rabbitmq", "apache kafka", "activemq", "nats", "sqs", "pubsub",
    "unit testing", "integration testing", "system testing",
    "pytest", "unittest", "junit", "mockito", "selenium", "cypress",
    "playwright", "jest", "mocha", "chai",
    "oauth", "oauth2", "jwt", "authentication", "authorization",
    "openid connect", "saml", "cybersecurity", "penetration testing",
    "git", "github", "gitlab", "bitbucket", "svn",
    "linux", "unix", "ubuntu", "centos", "debian", "windows server",
    "prometheus", "grafana", "datadog", "new relic", "splunk", "elk stack",
    "logstash", "kibana", "fluentd", "fluentbit",
    "http", "https", "tcp/ip", "dns", "load balancing", "nginx", "apache server",
    "containerization", "kubernetes operators", "istio", "linkerd",
    "blockchain", "ethereum", "solidity", "web3", "smart contracts",
    "unity", "unreal engine", "godot",
    "arduino", "raspberry pi", "embedded c", "iot", "mqtt",
    "ros", "robot operating system",
    "figma", "adobe xd", "sketch", "ui design", "ux design", "wireframing",
    "agile", "scrum", "kanban", "jira", "confluence", "trello",
    "swagger", "openapi", "postman", "markdown",
    "microsoft excel", "google sheets", "powerpoint", "word",
    "leadership", "teamwork", "communication", "problem solving",
    "time management", "critical thinking",
]

SKILL_ALIASES = {
    "js": "javascript",
    "ts": "typescript",
    "py": "python",
    "rb": "ruby",
    "kt": "kotlin",
    "cpp": "c++",
    "csharp": "c#",
    "cs": "c#",
    "golang": "go",
    "tf": "tensorflow",
    "torch": "pytorch",
    "sklearn": "scikit-learn",
    "np": "numpy",
    "pd": "pandas",
    "plt": "matplotlib",
    "sns": "seaborn",
    "xgb": "xgboost",
    "lgbm": "lightgbm",
    "reactjs": "react",
    "nextjs": "next.js",
    "node": "nodejs",
    "expressjs": "express",
    "vuejs": "vue",
    "nuxtjs": "nuxt.js",
    "html5": "html",
    "css3": "css",
    "k8s": "kubernetes",
    "docker-compose": "docker compose",
    "aws": "aws",
    "gcp": "gcp",
    "azure": "azure",
    "gh": "github",
    "gh-actions": "github actions",
    "ci": "ci/cd pipelines",
    "postgres": "postgresql",
    "psql": "postgresql",
    "mongo": "mongodb",
    "redisdb": "redis",
}

ROLE_SKILLS = {
    "data scientist": {
        "python": 3,
        "machine learning": 3,
        "pandas": 2,
        "numpy": 2,
        "statistics": 2,
        "data visualization": 1,
        "scikit-learn": 2,
    },
    "backend developer": {
        "java": 3,
        "spring boot": 3,
        "rest api": 3,
        "microservices": 2,
        "sql": 2,
        "mongodb": 1,
        "docker": 1,
    },
    "frontend developer": {
        "javascript": 3,
        "react": 3,
        "html": 2,
        "css": 2,
        "typescript": 2,
        "responsive design": 1,
        "api integration": 1,
    },
    "devops engineer": {
        "docker": 3,
        "kubernetes": 3,
        "aws": 3,
        "ci/cd pipelines": 2,
        "linux": 2,
        "terraform": 2,
        "monitoring": 1,
    },
    "software engineer": {
        "data structures": 3,
        "algorithms": 3,
        "java": 2,
        "python": 2,
        "oop": 2,
        "git": 1,
        "debugging": 1,
    },
    "full stack developer": {
        "javascript": 3,
        "react": 3,
        "nodejs": 3,
        "rest api": 2,
        "mongodb": 2,
        "docker": 1,
        "authentication": 1,
    },
    "data engineer": {
        "python": 3,
        "sql": 3,
        "data pipelines": 3,
        "etl": 2,
        "apache spark": 2,
        "airflow": 2,
        "aws": 1,
    },
    "machine learning engineer": {
        "python": 3,
        "tensorflow": 3,
        "pytorch": 3,
        "scikit-learn": 2,
        "model deployment": 2,
        "docker": 2,
        "feature engineering": 1,
    },
    "cloud engineer": {
        "aws": 3,
        "docker": 3,
        "kubernetes": 3,
        "terraform": 2,
        "networking": 2,
        "security": 2,
        "linux": 1,
    },
    "cybersecurity analyst": {
        "network security": 3,
        "penetration testing": 3,
        "vulnerability assessment": 3,
        "siem": 2,
        "incident response": 2,
        "encryption": 2,
        "firewalls": 1,
    },
    "database administrator": {
        "sql": 3,
        "postgresql": 3,
        "mysql": 2,
        "query tuning": 2,
        "performance tuning": 2,
        "backup": 2,
        "indexing": 1,
    },
    "qa engineer": {
        "automation testing": 3,
        "selenium": 3,
        "test cases": 2,
        "debugging": 2,
        "ci/cd pipelines": 2,
        "pytest": 1,
        "bug tracking": 1,
    },
    "site reliability engineer": {
        "linux": 3,
        "docker": 3,
        "kubernetes": 3,
        "monitoring": 2,
        "prometheus": 2,
        "aws": 2,
        "automation": 1,
    },
    "mlops engineer": {
        "mlops": 3,
        "docker": 3,
        "kubernetes": 3,
        "ci/cd pipelines": 2,
        "model deployment": 2,
        "monitoring": 2,
        "airflow": 1,
    },
    "product manager": {
        "agile": 3,
        "scrum": 3,
        "roadmapping": 3,
        "stakeholder management": 2,
        "jira": 2,
        "product strategy": 2,
        "kpi tracking": 1,
    },
    "business analyst": {
        "requirement gathering": 3,
        "data analysis": 3,
        "sql": 2,
        "excel": 2,
        "reporting": 2,
        "documentation": 2,
        "stakeholder communication": 1,
    },
    "ux designer": {
        "user research": 3,
        "wireframing": 3,
        "prototyping": 3,
        "figma": 2,
        "usability testing": 2,
        "interaction design": 1,
    },
    "blockchain developer": {
        "blockchain": 3,
        "solidity": 3,
        "smart contracts": 3,
        "web3": 2,
        "cryptography": 2,
        "ethereum": 1,
    },
    "mobile app developer": {
        "android": 3,
        "ios": 3,
        "kotlin": 2,
        "swift": 2,
        "flutter": 2,
        "api integration": 2,
        "firebase": 1,
    },
    "network engineer": {
        "tcp/ip": 3,
        "routing": 3,
        "switching": 3,
        "dns": 2,
        "firewalls": 2,
        "network security": 2,
        "troubleshooting": 1,
    },
    "system administrator": {
        "linux": 3,
        "windows server": 3,
        "networking": 2,
        "backup": 2,
        "monitoring": 2,
        "security": 2,
        "troubleshooting": 1,
    },
}

REQUIRED_HINTS = (
    "must",
    "required",
    "requirements",
    "need to",
    "needs to",
    "strong experience",
    "proficient",
    "hands-on",
    "expertise in",
    "mandatory",
)

PREFERRED_HINTS = (
    "preferred",
    "nice to have",
    "good to have",
    "plus",
    "bonus",
    "desired",
    "would be great",
)

SECTION_HEADERS = {
    "summary": (
        "about the role",
        "job summary",
        "role summary",
        "position summary",
        "overview",
        "role overview",
        "about this role",
    ),
    "responsibilities": (
        "responsibilities",
        "what you ll do",
        "what you'll do",
        "what you will do",
        "what you ll be doing",
        "what you'll be doing",
        "in this role",
        "day to day",
        "your impact",
        "what you ll own",
        "what you'll own",
    ),
    "required": (
        "basic qualifications",
        "minimum qualifications",
        "minimum requirements",
        "required qualifications",
        "required skills",
        "requirements",
        "must have",
        "what you bring",
        "what we re looking for",
        "what we're looking for",
        "you have",
    ),
    "preferred": (
        "preferred qualifications",
        "preferred skills",
        "nice to have",
        "good to have",
        "bonus points",
        "preferred",
        "pluses",
    ),
    "location": (
        "location",
        "work location",
        "remote",
        "hybrid",
        "onsite",
        "travel",
        "work authorization",
    ),
    "benefits": (
        "benefits",
        "perks",
        "what we offer",
        "compensation",
        "salary",
    ),
    "company": (
        "about us",
        "about the company",
        "who we are",
        "company overview",
    ),
}

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in", "is", "of",
    "on", "or", "that", "the", "to", "with", "will", "you", "your", "our", "we", "they",
    "this", "those", "these", "using", "use", "build", "develop", "developer", "engineer",
    "experience", "years", "year", "work", "working", "skills", "knowledge", "ability",
}

SOFT_SKILLS = {
    "leadership",
    "teamwork",
    "communication",
    "problem solving",
    "time management",
    "critical thinking",
}

embed_model = SentenceTransformer("all-MiniLM-L6-v2")


def normalize_skill_name(skill):
    return SKILL_ALIASES.get(skill.lower().strip(), skill.lower().strip())


def normalize_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9+#.\-/\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def normalize_heading(text):
    heading = normalize_text(text)
    return heading.strip(" :-")


def split_sentences(text):
    return [part.strip() for part in re.split(r"[\n.;:]+", text) if part.strip()]


def classify_section_label(text):
    heading = normalize_heading(text)
    if not heading:
        return None

    for label, phrases in SECTION_HEADERS.items():
        for phrase in phrases:
            normalized_phrase = normalize_heading(phrase)
            if heading == normalized_phrase or heading.startswith(normalized_phrase):
                return label

    return None


def detect_section_header(line):
    stripped = line.strip()
    if not stripped:
        return None, ""

    if ":" in stripped:
        prefix, suffix = stripped.split(":", 1)
        label = classify_section_label(prefix)
        if label:
            return label, suffix.strip()

    candidate = stripped.strip("-* ")
    label = classify_section_label(candidate)
    if label and len(candidate.split()) <= 7 and len(candidate) <= 80:
        return label, ""

    return None, ""


def parse_job_sections(job_description):
    sections = {label: [] for label in SECTION_HEADERS}
    sections["other"] = []
    current_section = "other"

    for raw_line in job_description.splitlines():
        header_label, inline_content = detect_section_header(raw_line)
        if header_label:
            current_section = header_label
            if inline_content:
                sections[current_section].append(inline_content)
            continue

        cleaned_line = raw_line.strip().strip("-* ").strip()
        if cleaned_line:
            sections[current_section].append(cleaned_line)

    return {
        label: " ".join(parts).strip()
        for label, parts in sections.items()
        if any(part.strip() for part in parts)
    }


def skill_pattern(skill):
    escaped = re.escape(skill)
    return rf"(?<![a-z0-9+#.]){escaped}(?![a-z0-9+#.])"


def extract_skills(text):
    normalized = normalize_text(text)
    found = set()

    for raw_skill in SKILLS_DB:
        skill = normalize_skill_name(raw_skill)
        if re.search(skill_pattern(skill), normalized):
            found.add(skill)

    for alias, canonical in SKILL_ALIASES.items():
        if re.search(skill_pattern(alias), normalized):
            found.add(canonical)

    return sorted(found)


def get_role_template(job_role):
    role_name = job_role.lower().strip()
    for role, skills in ROLE_SKILLS.items():
        if role in role_name:
            return skills
    return {}


def extract_years(text):
    matches = re.findall(r"(\d+)\+?\s*(?:years|year|yrs|yr)", text.lower())
    if not matches:
        return 0
    return max(int(value) for value in matches)


def extract_experience_requirement(job_description):
    years = extract_years(job_description)
    if years:
        return years

    lowered = job_description.lower()
    if "senior" in lowered:
        return 5
    if "mid" in lowered or "intermediate" in lowered:
        return 3
    if "junior" in lowered or "entry level" in lowered or "fresher" in lowered:
        return 1
    return 0


def classify_sentence(sentence):
    lowered = sentence.lower()
    if any(hint in lowered for hint in REQUIRED_HINTS):
        return "required"
    if any(hint in lowered for hint in PREFERRED_HINTS):
        return "preferred"
    return "neutral"


def add_weighted_skills(target, skills, weight):
    for skill in skills:
        target[skill] = max(target.get(skill, 0), weight)


def is_soft_skill(skill):
    return skill in SOFT_SKILLS


def resolve_sentence_bucket(section_label, sentence_label):
    if sentence_label in {"required", "preferred"}:
        return sentence_label
    if section_label == "required":
        return "required"
    if section_label == "preferred":
        return "preferred"
    if section_label in {"responsibilities", "summary"}:
        return "contextual"
    return None


def extract_job_profile(job_description, job_role):
    required_skills = {}
    preferred_skills = {}
    contextual_skills = {}
    sections = parse_job_sections(job_description)
    jd_skills = extract_skills(job_description)

    for section_label, section_text in sections.items():
        if section_label in {"benefits", "company", "location"}:
            continue

        for sentence in split_sentences(section_text):
            sentence_skills = extract_skills(sentence)
            if not sentence_skills:
                continue

            bucket = resolve_sentence_bucket(section_label, classify_sentence(sentence))
            if bucket == "required":
                add_weighted_skills(required_skills, sentence_skills, 3)
            elif bucket == "preferred":
                add_weighted_skills(preferred_skills, sentence_skills, 1)
            elif bucket == "contextual":
                add_weighted_skills(contextual_skills, sentence_skills, 2 if section_label == "summary" else 1)

    if not required_skills and contextual_skills:
        add_weighted_skills(required_skills, contextual_skills.keys(), 2)

    if required_skills:
        for skill in contextual_skills:
            if skill not in required_skills and skill not in preferred_skills:
                preferred_skills[skill] = max(preferred_skills.get(skill, 0), 1)

    if not required_skills:
        add_weighted_skills(required_skills, jd_skills, 2)

    sections_detected = sorted(label for label in sections if label != "other")
    experience_source = " ".join(
        sections.get(label, "")
        for label in ("required", "summary", "responsibilities")
        if sections.get(label)
    ) or job_description
    experience_min = extract_experience_requirement(f"{job_role} {experience_source}")

    explicit_hard_skills = {
        skill
        for skill in set(required_skills) | set(preferred_skills) | set(contextual_skills)
        if not is_soft_skill(skill)
    }
    has_structured_requirement_section = any(
        label in sections for label in ("required", "preferred")
    )
    jd_quality_ok = (
        len(explicit_hard_skills) >= 2
        or (len(explicit_hard_skills) >= 1 and experience_min > 0)
        or (has_structured_requirement_section and len(explicit_hard_skills) >= 1)
    )

    if not jd_quality_ok:
        return {
            "required_skills": {},
            "preferred_skills": {},
            "experience_min": experience_min,
            "keywords": [],
            "sections_detected": sections_detected,
            "jd_quality_ok": False,
        }

    role_template = get_role_template(job_role)
    for skill, weight in role_template.items():
        normalized = normalize_skill_name(skill)
        if normalized in required_skills or normalized in preferred_skills:
            continue
        preferred_skills[normalized] = max(preferred_skills.get(normalized, 0), max(1, weight - 1))

    keyword_source = " ".join(
        sections.get(label, "")
        for label in ("summary", "responsibilities", "required", "preferred", "other")
        if sections.get(label)
    ) or job_description
    keywords = extract_keywords(keyword_source, required_skills.keys(), preferred_skills.keys())

    return {
        "required_skills": required_skills,
        "preferred_skills": preferred_skills,
        "experience_min": experience_min,
        "keywords": keywords,
        "sections_detected": sections_detected,
        "jd_quality_ok": True,
    }


def extract_keywords(text, required_skills=(), preferred_skills=(), limit=20):
    excluded = set(required_skills) | set(preferred_skills)
    tokens = re.findall(r"[a-z0-9+#.]{3,}", normalize_text(text))
    ranked = []

    for token in tokens:
        if token in STOPWORDS or token in excluded:
            continue
        if token not in ranked:
            ranked.append(token)
        if len(ranked) >= limit:
            break

    return ranked


def weighted_match_score(candidate_skills, weighted_skills):
    if not weighted_skills:
        return 1.0

    total_weight = sum(weighted_skills.values())
    matched_weight = sum(
        weight for skill, weight in weighted_skills.items() if skill in candidate_skills
    )
    return matched_weight / total_weight if total_weight else 1.0


def keyword_score(resume_text, keywords):
    if not keywords:
        return 1.0

    resume_tokens = set(re.findall(r"[a-z0-9+#.]{2,}", normalize_text(resume_text)))
    matched = sum(1 for keyword in keywords if keyword in resume_tokens)
    return matched / len(keywords)


def jd_tfidf_score(resume_text, job_description):
    if not resume_text.strip() or not job_description.strip():
        return 0.0

    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf = vectorizer.fit_transform([resume_text, job_description])
    return cosine_similarity(tfidf[0], tfidf[1])[0][0]


def semantic_score(resume_text, job_description):
    if not resume_text.strip() or not job_description.strip():
        return 0.0

    emb1 = embed_model.encode(resume_text)
    emb2 = embed_model.encode(job_description)
    return util.cos_sim(emb1, emb2).item()


def experience_alignment_score(candidate_years, required_years):
    if required_years <= 0:
        return 1.0 if candidate_years > 0 else 0.7
    if candidate_years >= required_years:
        return 1.0
    if candidate_years == required_years - 1:
        return 0.7
    if candidate_years > 0:
        return 0.4
    return 0.1


def interpret_score(score):
    if score >= 85:
        return "Excellent Match"
    if score >= 70:
        return "Good Match"
    if score >= 50:
        return "Average Match"
    return "Low Match"


def generate_recommendations(missing_required_skills, missing_preferred_skills, experience_gap):
    recommendations = []

    for skill in missing_required_skills[:5]:
        recommendations.append(f"Add evidence of {skill} because it appears to be required in the job description.")

    for skill in missing_preferred_skills[:3]:
        recommendations.append(f"Highlight {skill} if you have it; it looks like a preferred skill for this role.")

    if experience_gap > 0:
        recommendations.append(
            f"The job description appears to ask for about {experience_gap} more year(s) of experience than the resume shows."
        )

    return recommendations


def calculate_ats_score(resume_text, job_description, job_role):
    resume_skills = set(extract_skills(resume_text))
    job_profile = extract_job_profile(job_description, job_role)

    required_skills = job_profile["required_skills"]
    preferred_skills = job_profile["preferred_skills"]

    if not job_profile.get("jd_quality_ok", True):
        return {
            "error": "Could not extract enough hard requirements from the job description",
            "ats_score": 0,
        }

    if not required_skills and not preferred_skills:
        return {
            "error": "Could not extract enough job requirements",
            "ats_score": 0,
        }

    required_score = weighted_match_score(resume_skills, required_skills)
    preferred_score = weighted_match_score(resume_skills, preferred_skills)
    candidate_years = extract_years(resume_text)
    required_years = job_profile["experience_min"]
    exp_score = experience_alignment_score(candidate_years, required_years)

    literal_keyword_score = keyword_score(resume_text, job_profile["keywords"])
    tfidf_score = jd_tfidf_score(resume_text, job_description)
    combined_keyword_score = min(1.0, (0.65 * literal_keyword_score) + (0.35 * tfidf_score))
    sem_score = min(1.0, semantic_score(resume_text, job_description))

    ats = (
        0.45 * required_score +
        0.20 * preferred_score +
        0.20 * exp_score +
        0.10 * combined_keyword_score +
        0.05 * sem_score
    )
    ats = round(ats * 100, 2)

    matched_required = sorted(skill for skill in required_skills if skill in resume_skills)
    missing_required = sorted(skill for skill in required_skills if skill not in resume_skills)
    matched_preferred = sorted(skill for skill in preferred_skills if skill in resume_skills)
    missing_preferred = sorted(skill for skill in preferred_skills if skill not in resume_skills)

    missing_skills = missing_required + [skill for skill in missing_preferred if skill not in missing_required]
    recommendations = generate_recommendations(
        missing_required,
        missing_preferred,
        max(required_years - candidate_years, 0),
    )

    return {
        "ats_score": ats,
        "fit_level": interpret_score(ats),
        "experience_years": candidate_years,
        "experience_required": required_years,
        "experience_score": round(exp_score, 2),
        "skill_score": round(required_score, 2),
        "preferred_skill_score": round(preferred_score, 2),
        "keyword_score": round(combined_keyword_score, 2),
        "semantic_score": round(sem_score, 2),
        "matched_skills": matched_required + [skill for skill in matched_preferred if skill not in matched_required],
        "missing_skills": missing_skills,
        "required_skills_matched": matched_required,
        "required_skills_missing": missing_required,
        "preferred_skills_matched": matched_preferred,
        "preferred_skills_missing": missing_preferred,
        "recommendations": recommendations,
    }
