export class QuestionService {
  constructor() {
    this.questions = {
      easy: [],
      medium: [],
      hard: [],
    };

    this.loaded = false;
    this.apiBase = this.getApiBase();
  }

  getApiBase() {
    if (
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1"
    ) {
      return "http://localhost:3001/api";
    }
    return "/api";
  }

  async loadQuestions() {
    if (this.loaded) return;

    try {
      const response = await fetch(`${this.apiBase}/questions`);
      if (!response.ok) throw new Error("Erro na API");

      const data = await response.json();

      this.questions.easy = this.normalizeQuestions(data.easy || [], "easy");
      this.questions.medium = this.normalizeQuestions(
        data.medium || [],
        "medium"
      );
      this.questions.hard = this.normalizeQuestions(data.hard || [], "hard");

      this.loaded = true;
    } catch (err) {
      console.warn("⚠️ API falhou, usando perguntas locais");
      await this.loadLocalQuestions();
    }
  }

  async loadLocalQuestions() {
    try {
      const response = await fetch("./questions.json");
      const data = await response.json();

      this.questions.easy = this.normalizeQuestions(data.easy || [], "easy");
      this.questions.medium = this.normalizeQuestions(
        data.medium || [],
        "medium"
      );
      this.questions.hard = this.normalizeQuestions(data.hard || [], "hard");

      this.loaded = true;
    } catch (error) {
      console.error("❌ Erro ao carregar perguntas locais:", error);
      this.useFallback();
    }
  }

  // 🔥 CONVERTE answer → correct
  normalizeQuestions(questions, difficulty) {
    return questions.map((q) => {
      const correctIndex = q.options.indexOf(q.answer);

      return {
        question: q.question,
        options: q.options,
        correct: correctIndex, // 👈 AGORA O UI FUNCIONA!
        difficulty: difficulty,
      };
    });
  }

  shuffle(array) {
    let i = array.length,
      j,
      temp;
    while (i > 0) {
      j = Math.floor(Math.random() * i--);
      temp = array[i];
      array[i] = array[j];
      array[j] = temp;
    }
    return array;
  }

  async getRandomQuestions() {
    if (!this.loaded) await this.loadQuestions();

    const pick = (arr) => this.shuffle([...arr]).slice(0, 5);

    return [
      ...pick(this.questions.easy),
      ...pick(this.questions.medium),
      ...pick(this.questions.hard),
    ];
  }
}
