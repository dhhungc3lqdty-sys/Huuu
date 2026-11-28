require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

// Cấu hình luật chơi chính thức
const GAME_CONFIG = {
  QUESTION_DURATION_MS: 20000, // 20 giây mỗi câu
  NETWORK_GRACE_MS: 500,       // Bù trễ mạng 500ms
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'congnghe10'
};

// Bộ 10 câu hỏi Công nghệ Thiết kế 10 - Chương 2, Bài 8 (Kết nối tri thức)
const QUESTIONS = [
  {
    id: 1,
    text: 'Bản vẽ kĩ thuật là phương tiện thông tin dùng trong lĩnh vực nào sau đây?',
    options: [
      'Sản xuất và đời sống',
      'Văn học và nghệ thuật',
      'Tài chính và ngân hàng',
      'Du lịch và dịch vụ'
    ],
    correctIndex: 0
  },
  {
    id: 2,
    text: 'Theo tiêu chuẩn Việt Nam (TCVN), có mấy khổ giấy chính dùng trong bản vẽ kĩ thuật?',
    options: [
      '3 khổ giấy (A0, A1, A2)',
      '4 khổ giấy (A1, A2, A3, A4)',
      '5 khổ giấy (A0, A1, A2, A3, A4)',
      '6 khổ giấy (A0, A1, A2, A3, A4, A5)'
    ],
    correctIndex: 2
  },
  {
    id: 3,
    text: 'Kích thước của khổ giấy A4 theo tiêu chuẩn quy định là bao nhiêu?',
    options: [
      '420 × 297 mm',
      '297 × 210 mm',
      '594 × 420 mm',
      '841 × 594 mm'
    ],
    correctIndex: 1
  },
  {
    id: 4,
    text: 'Tỉ lệ 2 : 1 ghi trên khung tên của bản vẽ kĩ thuật thuộc loại tỉ lệ nào?',
    options: [
      'Tỉ lệ thu nhỏ',
      'Tỉ lệ nguyên hình',
      'Tỉ lệ phóng to',
      'Tỉ lệ ước lượng'
    ],
    correctIndex: 2
  },
  {
    id: 5,
    text: 'Loại nét vẽ nào được dùng để vẽ đường bao thấy và cạnh thấy của vật thể?',
    options: [
      'Nét đứt mảnh',
      'Nét liền mảnh',
      'Nét gạch chấm mảnh',
      'Nét liền đậm'
    ],
    correctIndex: 3
  },
  {
    id: 6,
    text: 'Đường bao khuất và cạnh khuất của vật thể được biểu diễn bằng loại nét nào?',
    options: [
      'Nét đứt mảnh',
      'Nét liền mảnh',
      'Nét lượn sóng',
      'Nét liền đậm'
    ],
    correctIndex: 0
  },
  {
    id: 7,
    text: 'Đường tâm và đường trục đối xứng trên bản vẽ kĩ thuật được vẽ bằng loại nét gì?',
    options: [
      'Nét liền mảnh',
      'Nét gạch chấm mảnh',
      'Nét đứt mảnh',
      'Nét gạch hai chấm mảnh'
    ],
    correctIndex: 1
  },
  {
    id: 8,
    text: 'Trong bản vẽ kĩ thuật cơ khí, đơn vị đo độ dài ghi trên kích thước (nếu không chú thích gì thêm) là gì?',
    options: [
      'Centimét (cm)',
      'Mét (m)',
      'Milimét (mm)',
      'Đềximét (dm)'
    ],
    correctIndex: 2
  },
  {
    id: 9,
    text: 'Khi ghi kích thước cho đường thẳng đứng, con số kích thước được đặt như thế nào so với đường kích thước?',
    options: [
      'Bên phải đường kích thước, đầu chữ số hướng sang phải',
      'Bên trái đường kích thước, đầu chữ số hướng sang trái',
      'Phía dưới đường kích thước, đầu chữ số hướng xuống dưới',
      'Cắt ngang ở chính giữa đường kích thước'
    ],
    correctIndex: 1
  },
  {
    id: 10,
    text: 'Khung tên của bản vẽ kĩ thuật thường được đặt ở vị trí nào trên tờ giấy vẽ?',
    options: [
      'Góc trên bên trái',
      'Góc trên bên phải',
      'Góc dưới bên trái',
      'Góc dưới bên phải'
    ],
    correctIndex: 3
  }
];

// Trạng thái game lưu trực tiếp trên RAM
let gameState = createInitialState();

function createInitialState() {
  return {
    status: 'WAITING', // 'WAITING' | 'QUESTION' | 'LEADERBOARD' | 'ENDED'
    currentQuestionIndex: -1,
    questionStartHrTime: null,
    questionStartTimestamp: 0,
    timerId: null,
    players: {}
  };
}

// Hàm chấm điểm sau mỗi câu hỏi
function evaluateRound(players, questionIndex, correctIndex) {
  const roundSummary = {};

  for (const playerId in players) {
    const player = players[playerId];
    const submission = player.currentAnswer;

    if (submission && submission.choice === correctIndex) {
      player.totalScore += 10;
      player.totalTimeMs += submission.timeTakenMs;
      player.history[questionIndex] = {
        choice: submission.choice,
        isCorrect: true,
        points: 10,
        timeMs: submission.timeTakenMs
      };
      roundSummary[playerId] = {
        isCorrect: true,
        pointsEarned: 10,
        timeTakenMs: submission.timeTakenMs,
        totalScore: player.totalScore,
        totalTimeMs: player.totalTimeMs
      };
    } else {
      player.history[questionIndex] = {
        choice: submission ? submission.choice : null,
        isCorrect: false,
        points: 0,
        timeMs: submission ? submission.timeTakenMs : null
      };
      roundSummary[playerId] = {
        isCorrect: false,
        pointsEarned: 0,
        timeTakenMs: submission ? submission.timeTakenMs : null,
        totalScore: player.totalScore,
        totalTimeMs: player.totalTimeMs
      };
    }

    player.currentAnswer = null;
  }

  return roundSummary;
}

// Hàm xếp hạng: Tổng điểm giảm dần -> Tổng thời gian trả lời đúng tăng dần (hỗ trợ đồng hạng)
function calculateLeaderboard(players) {
  const list = Object.values(players).map((p) => ({
    id: p.id,
    name: p.name,
    totalScore: p.totalScore,
    totalTimeMs: p.totalTimeMs,
    connected: p.connected,
    history: p.history
  }));

  list.sort((a, b) => {
    if (b.totalScore !== a.totalScore) {
      return b.totalScore - a.totalScore;
    }
    return a.totalTimeMs - b.totalTimeMs;
  });

  for (let i = 0; i < list.length; i++) {
    if (i === 0) {
      list[i].rank = 1;
    } else {
      const prev = list[i - 1];
      const curr = list[i];
      if (curr.totalScore === prev.totalScore && curr.totalTimeMs === prev.totalTimeMs) {
        curr.rank = prev.rank; // Đồng hạng
      } else {
        curr.rank = i + 1;
      }
    }
  }

  return list;
}

// Hàm chốt kết quả câu hỏi hiện tại
function finalizeCurrentQuestion() {
  if (gameState.status !== 'QUESTION') return;

  if (gameState.timerId) {
    clearTimeout(gameState.timerId);
    gameState.timerId = null;
  }

  const qIndex = gameState.currentQuestionIndex;
  const currentQuestion = QUESTIONS[qIndex];
  const roundSummary = evaluateRound(gameState.players, qIndex, currentQuestion.correctIndex);
  const leaderboard = calculateLeaderboard(gameState.players);

  const isLastQuestion = qIndex >= QUESTIONS.length - 1;
  gameState.status = isLastQuestion ? 'ENDED' : 'LEADERBOARD';

  // Gửi kết quả lên màn hình Admin/MC
  io.to('admin_room').emit('game:round_result', {
    status: gameState.status,
    questionIndex: qIndex,
    totalQuestions: QUESTIONS.length,
    correctIndex: currentQuestion.correctIndex,
    correctText: currentQuestion.options[currentQuestion.correctIndex],
    leaderboard
  });

  // Gửi phản hồi cá nhân xuống từng điện thoại người chơi
  for (const playerId in gameState.players) {
    const player = gameState.players[playerId];
    if (player.connected && player.socketId) {
      const rankEntry = leaderboard.find((item) => item.id === playerId);
      io.to(player.socketId).emit('player:round_feedback', {
        status: gameState.status,
        correctIndex: currentQuestion.correctIndex,
        result: roundSummary[playerId],
        rank: rankEntry ? rankEntry.rank : null,
        totalPlayers: leaderboard.length
      });
    }
  }
}

io.on('connection', (socket) => {
  // ================= KÊNH QUẢN TRỊ (ADMIN / MC) =================
  socket.on('admin:auth', ({ password }) => {
    if (password !== GAME_CONFIG.ADMIN_PASSWORD) {
      return socket.emit('admin:auth_error', { message: 'Mật khẩu quản trị không chính xác!' });
    }
    socket.join('admin_room');
    socket.emit('admin:init_state', {
      status: gameState.status,
      currentQuestionIndex: gameState.currentQuestionIndex,
      totalQuestions: QUESTIONS.length,
      players: Object.values(gameState.players).map((p) => ({
        id: p.id,
        name: p.name,
        connected: p.connected
      })),
      leaderboard: calculateLeaderboard(gameState.players)
    });
  });

  socket.on('admin:next_question', () => {
    if (!socket.rooms.has('admin_room')) return;
    if (gameState.status === 'QUESTION') return;

    const nextIndex = gameState.currentQuestionIndex + 1;
    if (nextIndex >= QUESTIONS.length) return;

    gameState.currentQuestionIndex = nextIndex;
    gameState.status = 'QUESTION';
    gameState.questionStartHrTime = process.hrtime.bigint();
    gameState.questionStartTimestamp = Date.now();

    for (const id in gameState.players) {
      gameState.players[id].currentAnswer = null;
    }

    const q = QUESTIONS[nextIndex];
    const payload = {
      questionIndex: nextIndex,
      totalQuestions: QUESTIONS.length,
      text: q.text,
      options: q.options,
      durationMs: GAME_CONFIG.QUESTION_DURATION_MS
    };

    io.to('admin_room').emit('game:question', payload);
    io.to('players_room').emit('game:question', payload);

    gameState.timerId = setTimeout(() => {
      finalizeCurrentQuestion();
    }, GAME_CONFIG.QUESTION_DURATION_MS + GAME_CONFIG.NETWORK_GRACE_MS);
  });

  socket.on('admin:reset_game', () => {
    if (!socket.rooms.has('admin_room')) return;
    if (gameState.timerId) clearTimeout(gameState.timerId);

    const existingPlayers = gameState.players;
    gameState = createInitialState();

    for (const id in existingPlayers) {
      if (existingPlayers[id].connected) {
        gameState.players[id] = {
          ...existingPlayers[id],
          totalScore: 0,
          totalTimeMs: 0,
          currentAnswer: null,
          history: {}
        };
      }
    }

    io.to('admin_room').emit('admin:init_state', {
      status: gameState.status,
      currentQuestionIndex: gameState.currentQuestionIndex,
      totalQuestions: QUESTIONS.length,
      players: Object.values(gameState.players).map((p) => ({
        id: p.id,
        name: p.name,
        connected: p.connected
      })),
      leaderboard: []
    });

    io.to('players_room').emit('game:reset');
  });

  // ================= KÊNH NGƯỜI CHƠI (PLAYER) =================
  socket.on('player:join', ({ playerId, name }) => {
    if (!playerId || !name || !name.trim()) return;
    const cleanName = name.trim().slice(0, 35);

    socket.join('players_room');
    socket.data.playerId = playerId;

    if (gameState.players[playerId]) {
      gameState.players[playerId].socketId = socket.id;
      gameState.players[playerId].name = cleanName;
      gameState.players[playerId].connected = true;
    } else {
      gameState.players[playerId] = {
        id: playerId,
        socketId: socket.id,
        name: cleanName,
        totalScore: 0,
        totalTimeMs: 0,
        currentAnswer: null,
        connected: true,
        history: {}
      };
    }

    const player = gameState.players[playerId];
    let currentQuestionPayload = null;

    if (gameState.status === 'QUESTION' && gameState.currentQuestionIndex >= 0) {
      const q = QUESTIONS[gameState.currentQuestionIndex];
      const elapsedMs = Number((process.hrtime.bigint() - gameState.questionStartHrTime) / 1000000n);
      const remainingMs = Math.max(0, GAME_CONFIG.QUESTION_DURATION_MS - elapsedMs);
      currentQuestionPayload = {
        questionIndex: gameState.currentQuestionIndex,
        totalQuestions: QUESTIONS.length,
        text: q.text,
        options: q.options,
        remainingMs,
        alreadyAnswered: player.currentAnswer !== null,
        submittedChoice: player.currentAnswer ? player.currentAnswer.choice : null
      };
    }

    socket.emit('player:joined', {
      status: gameState.status,
      player: {
        id: player.id,
        name: player.name,
        totalScore: player.totalScore,
        totalTimeMs: player.totalTimeMs
      },
      currentQuestion: currentQuestionPayload
    });

    io.to('admin_room').emit('admin:players_update', {
      players: Object.values(gameState.players).map((p) => ({
        id: p.id,
        name: p.name,
        connected: p.connected
      }))
    });
  });

  socket.on('player:submit', ({ choice }) => {
    const playerId = socket.data.playerId;
    const player = gameState.players[playerId];

    if (
      gameState.status !== 'QUESTION' ||
      !player ||
      player.currentAnswer !== null ||
      ![0, 1, 2, 3].includes(choice)
    ) {
      return;
    }

    const elapsedNs = process.hrtime.bigint() - gameState.questionStartHrTime;
    let timeTakenMs = Number(elapsedNs / 1000000n);

    if (timeTakenMs > GAME_CONFIG.QUESTION_DURATION_MS + GAME_CONFIG.NETWORK_GRACE_MS) {
      return;
    }

    timeTakenMs = Math.max(1, Math.min(timeTakenMs, GAME_CONFIG.QUESTION_DURATION_MS));
    player.currentAnswer = { choice, timeTakenMs };

    socket.emit('player:answer_locked', { choice, timeTakenMs });

    const connectedPlayers = Object.values(gameState.players).filter((p) => p.connected);
    const answeredCount = connectedPlayers.filter((p) => p.currentAnswer !== null).length;

    io.to('admin_room').emit('admin:answer_progress', {
      answeredCount,
      totalConnected: connectedPlayers.length
    });

    if (connectedPlayers.length > 0 && answeredCount === connectedPlayers.length) {
      finalizeCurrentQuestion();
    }
  });

  socket.on('disconnect', () => {
    const playerId = socket.data.playerId;
    if (playerId && gameState.players[playerId]) {
      gameState.players[playerId].connected = false;
      io.to('admin_room').emit('admin:players_update', {
        players: Object.values(gameState.players).map((p) => ({
          id: p.id,
          name: p.name,
          connected: p.connected
        }))
      });
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server trò chơi đang chạy tại cổng ${PORT}`);
});
