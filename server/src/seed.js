/**
 * Seed script — creates demo data for the Cadet Rank System
 *
 * Run:  node src/seed.js
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Task from './models/Task.js';
import Achievement from './models/Achievement.js';
import XpLog from './models/XpLog.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cadet-rank';

async function seed() {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // ── Clear existing data ─────────────────────────────────────
    await User.deleteMany({});
    await Task.deleteMany({});
    await Achievement.deleteMany({});
    await XpLog.deleteMany({});
    console.log('🗑  Collections cleared');

    // ── Users ───────────────────────────────────────────────────
    const admin = await User.create({
        name: 'Адміністратор Системи', callsign: 'ADMIN', email: 'admin@academy.ua',
        password: 'admin123', role: 'admin', unit: 'Управління', xp: 0,
    });

    const officer = await User.create({
        name: 'Капітан Олексій Шевченко', callsign: 'CAPTAIN', email: 'officer@academy.ua',
        password: 'officer123', role: 'officer', unit: '1-й взвод', xp: 0,
    });

    const cadetsData = [
        { name: 'Олег Ковальчук', callsign: 'GHOST', unit: '1-й взвод', xp: 3210 },
        { name: 'Сергій Бойко', callsign: 'TITAN', unit: '2-й взвод', xp: 2980 },
        { name: 'Іван Петренко', callsign: 'FALCON-1', unit: '1-й взвод', xp: 2650 },
        { name: 'Андрій Мельник', callsign: 'WOLF', unit: '3-й взвод', xp: 2100 },
        { name: 'Дмитро Сірченко', callsign: 'EAGLE', unit: '2-й взвод', xp: 1890 },
        { name: 'Тарас Грищенко', callsign: 'VIPER', unit: '1-й взвод', xp: 1640 },
        { name: 'Роман Кравченко', callsign: 'BEAR', unit: '3-й взвод', xp: 1430 },
        { name: 'Микола Ткаченко', callsign: 'HAWK', unit: '2-й взвод', xp: 1200 },
        { name: 'Василь Романенко', callsign: 'STORM', unit: '1-й взвод', xp: 820 },
        { name: 'Петро Дорошенко', callsign: 'SHADOW', unit: '3-й взвод', xp: 450 },
    ];

    const cadets = [];
    for (const c of cadetsData) {
        const user = await User.create({
            ...c, email: `${c.callsign.toLowerCase()}@academy.ua`,
            password: 'cadet123', role: 'cadet',
        });
        cadets.push(user);
    }
    console.log(`👤 Created ${cadets.length} cadets + 1 officer + 1 admin`);

    // ── Achievements ────────────────────────────────────────────
    const badges = await Achievement.create([
        { name: 'Снайпер', description: 'Влучність стрільби 95%+', icon: '🎯', category: 'combat', xpBonus: 50 },
        { name: 'Марафонець', description: 'Пробіг 100 км за семестр', icon: '🏃', category: 'combat', xpBonus: 40 },
        { name: 'Відмінник', description: 'Середній бал вище 95', icon: '📚', category: 'academic', xpBonus: 60 },
        { name: 'Лідер', description: 'Успішне командування відділенням', icon: '⭐', category: 'leadership', xpBonus: 80 },
        { name: 'Тактик', description: 'Перемога у тактичних навчаннях', icon: '🗺️', category: 'combat', xpBonus: 70 },
        { name: 'Перша кров', description: 'Виконано перше завдання', icon: '🔥', category: 'special', xpBonus: 20 },
    ]);

    // Award some badges to cadets
    const awards = [
        [0, [0, 1, 4]],           // GHOST: Снайпер, Марафонець, Тактик
        [1, [2, 3]],              // TITAN: Відмінник, Лідер
        [2, [0, 5]],              // FALCON-1: Снайпер, Перша кров
        [3, [1]],                 // WOLF: Марафонець
        [4, [2, 5]],              // EAGLE: Відмінник, Перша кров
        [5, [5]],                 // VIPER: Перша кров
        [6, [5]],                 // BEAR: Перша кров
    ];

    for (const [cadetIdx, badgeIdxs] of awards) {
        for (const bIdx of badgeIdxs) {
            badges[bIdx].awardedTo.push({
                user: cadets[cadetIdx]._id,
                awardedAt: randomPastDate(60),
                awardedBy: officer._id,
            });
            cadets[cadetIdx].achievements.push(badges[bIdx]._id);
        }
        await cadets[cadetIdx].save();
    }
    for (const b of badges) await b.save();
    console.log(`🏅 Created ${badges.length} achievements, awarded to cadets`);

    // ── Tasks ───────────────────────────────────────────────────
    const tasksData = [
        { title: 'Тактичне орієнтування на місцевості', xpReward: 150, category: 'tactical', status: 'open' },
        { title: 'Залік з вогневої підготовки', xpReward: 200, category: 'physical', status: 'open' },
        { title: 'Написання реферату з тактики', xpReward: 80, category: 'academic', status: 'open' },
        { title: 'Командування відділенням на навчаннях', xpReward: 300, category: 'leadership', status: 'pending_review', assignedTo: cadets[2]._id },
        { title: 'Марш-кидок 10 км', xpReward: 120, category: 'physical', status: 'completed', assignedTo: cadets[0]._id, completedAt: randomPastDate(5) },
        { title: 'Складання фізичних нормативів', xpReward: 100, category: 'physical', status: 'in_progress', assignedTo: cadets[1]._id },
        { title: 'Тестування з військової історії', xpReward: 60, category: 'academic', status: 'completed', assignedTo: cadets[3]._id, completedAt: randomPastDate(10) },
        { title: 'Навчальні стрільби з АК-74', xpReward: 180, category: 'tactical', status: 'in_progress', assignedTo: cadets[4]._id },
        { title: 'Розробка плану оборони позиції', xpReward: 250, category: 'tactical', status: 'open' },
        { title: 'Першe медична допомога (практичні)', xpReward: 90, category: 'other', status: 'pending_review', assignedTo: cadets[5]._id },
        { title: 'Бойова злагодженість відділення', xpReward: 200, category: 'leadership', status: 'open' },
        { title: 'Кросфіт тренування', xpReward: 70, category: 'physical', status: 'completed', assignedTo: cadets[6]._id, completedAt: randomPastDate(15) },
        { title: 'Вивчення карти місцевості', xpReward: 50, category: 'tactical', status: 'completed', assignedTo: cadets[2]._id, completedAt: randomPastDate(20) },
        { title: 'Доповідь з тактичної підготовки', xpReward: 110, category: 'academic', status: 'in_progress', assignedTo: cadets[7]._id },
        { title: 'Нічне орієнтування', xpReward: 160, category: 'tactical', status: 'open' },
    ];

    const tasks = [];
    for (const t of tasksData) {
        const task = await Task.create({
            ...t,
            createdBy: officer._id,
            deadline: randomFutureDate(30),
        });
        tasks.push(task);
    }
    console.log(`📋 Created ${tasks.length} tasks`);

    // ── XP Logs ─────────────────────────────────────────────────
    const logReasons = [
        { reason: 'Відмінне виконання бойового завдання', type: 'task', amount: 75 },
        { reason: 'Перемога у змаганнях зі стрільби', type: 'achievement', amount: 50 },
        { reason: 'Запізнення на шикування', type: 'penalty', amount: -20 },
        { reason: 'Кращий результат тижня', type: 'manual', amount: 100 },
        { reason: 'Виконання фізичних нормативів', type: 'task', amount: 60 },
        { reason: 'Допомога товаришу у навчанні', type: 'manual', amount: 30 },
        { reason: 'Порушення форми одягу', type: 'penalty', amount: -15 },
        { reason: 'Лідерство під час навчань', type: 'manual', amount: 120 },
        { reason: 'Здача заліку з вогневої підготовки', type: 'task', amount: 90 },
        { reason: 'Участь у спортивних змаганнях', type: 'manual', amount: 45 },
    ];

    let logCount = 0;
    for (const cadet of cadets) {
        const numLogs = Math.floor(Math.random() * 6) + 3;
        for (let i = 0; i < numLogs; i++) {
            const entry = logReasons[Math.floor(Math.random() * logReasons.length)];
            await XpLog.create({
                user: cadet._id,
                amount: entry.amount,
                reason: entry.reason,
                type: entry.type,
                grantedBy: officer._id,
                createdAt: randomPastDate(60),
            });
            logCount++;
        }
    }
    console.log(`📝 Created ${logCount} XP log entries`);

    // ── Summary ─────────────────────────────────────────────────
    console.log('\n═══════════════════════════════════════════');
    console.log('  ✅  SEED COMPLETED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════════');
    console.log(`  Admin:   admin@academy.ua / admin123`);
    console.log(`  Officer: officer@academy.ua / officer123`);
    console.log(`  Cadets:  <callsign>@academy.ua / cadet123`);
    console.log(`           (e.g. ghost@academy.ua / cadet123)`);
    console.log('═══════════════════════════════════════════\n');

    await mongoose.disconnect();
    process.exit(0);
}

// ── Helpers ─────────────────────────────────────────────────
function randomPastDate(daysAgo) {
    const d = new Date();
    d.setDate(d.getDate() - Math.floor(Math.random() * daysAgo));
    d.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
    return d;
}

function randomFutureDate(daysAhead) {
    const d = new Date();
    d.setDate(d.getDate() + Math.floor(Math.random() * daysAhead) + 1);
    return d;
}

seed().catch((err) => {
    console.error('❌ Seed error:', err);
    process.exit(1);
});
