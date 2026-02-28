export const LEVELS = [
    {
        id: 1,
        name: 'SECTOR 1',
        subtitle: 'Drone Incursion',
        bgColor: 0x0d1117,
        waveCount: 3,
        waves: [
            {
                label: 'WAVE 1',
                spawns: [
                    { type: 'basic', edge: 'top',    delay: 600,  count: 3, interval: 900 },
                    { type: 'basic', edge: 'bottom', delay: 2000, count: 2, interval: 900 },
                ]
            },
            {
                label: 'WAVE 2',
                spawns: [
                    { type: 'basic', edge: 'left',   delay: 400, count: 3, interval: 700 },
                    { type: 'basic', edge: 'right',  delay: 400, count: 3, interval: 700 },
                ]
            },
            {
                label: 'WAVE 3',
                spawns: [
                    { type: 'basic', edge: 'any', delay: 300, count: 6, interval: 600 },
                ]
            }
        ]
    },
    {
        id: 2,
        name: 'SECTOR 2',
        subtitle: 'Specter Protocol',
        bgColor: 0x0d1520,
        waveCount: 3,
        waves: [
            {
                label: 'WAVE 1',
                spawns: [
                    { type: 'basic', edge: 'top',    delay: 400, count: 4, interval: 600 },
                    { type: 'fast',  edge: 'right',  delay: 1200, count: 2, interval: 500 },
                ]
            },
            {
                label: 'WAVE 2',
                spawns: [
                    { type: 'fast',  edge: 'any', delay: 300, count: 4, interval: 400 },
                    { type: 'basic', edge: 'any', delay: 600, count: 3, interval: 600 },
                ]
            },
            {
                label: 'WAVE 3',
                spawns: [
                    { type: 'fast',  edge: 'any', delay: 200, count: 6, interval: 350 },
                    { type: 'basic', edge: 'any', delay: 400, count: 4, interval: 500 },
                ]
            }
        ]
    },
    {
        id: 3,
        name: 'SECTOR 3',
        subtitle: 'Iron Colossus',
        bgColor: 0x0d1a14,
        waveCount: 4,
        waves: [
            {
                label: 'WAVE 1',
                spawns: [
                    { type: 'tank',  edge: 'top',    delay: 500,  count: 1, interval: 0 },
                    { type: 'basic', edge: 'bottom', delay: 700,  count: 5, interval: 500 },
                ]
            },
            {
                label: 'WAVE 2',
                spawns: [
                    { type: 'tank',  edge: 'left',  delay: 300, count: 2, interval: 1800 },
                    { type: 'fast',  edge: 'right', delay: 300, count: 4, interval: 350 },
                ]
            },
            {
                label: 'WAVE 3',
                spawns: [
                    { type: 'basic', edge: 'any', delay: 200, count: 6, interval: 400 },
                    { type: 'fast',  edge: 'any', delay: 200, count: 4, interval: 300 },
                ]
            },
            {
                label: 'WAVE 4',
                spawns: [
                    { type: 'tank',  edge: 'top',    delay: 300, count: 2, interval: 2000 },
                    { type: 'fast',  edge: 'any',    delay: 800, count: 5, interval: 280 },
                    { type: 'basic', edge: 'bottom', delay: 600, count: 4, interval: 450 },
                ]
            }
        ]
    },
    {
        id: 4,
        name: 'SECTOR 4',
        subtitle: 'Overwhelming Force',
        bgColor: 0x1a0d14,
        waveCount: 4,
        waves: [
            {
                label: 'WAVE 1',
                spawns: [
                    { type: 'fast',  edge: 'any', delay: 200, count: 7,  interval: 280 },
                    { type: 'basic', edge: 'any', delay: 200, count: 5,  interval: 400 },
                ]
            },
            {
                label: 'WAVE 2',
                spawns: [
                    { type: 'tank',  edge: 'any', delay: 200, count: 3, interval: 1400 },
                    { type: 'fast',  edge: 'any', delay: 200, count: 6, interval: 300 },
                ]
            },
            {
                label: 'WAVE 3',
                spawns: [
                    { type: 'basic', edge: 'top',    delay: 200, count: 6, interval: 300 },
                    { type: 'basic', edge: 'bottom', delay: 200, count: 6, interval: 300 },
                    { type: 'fast',  edge: 'left',   delay: 200, count: 4, interval: 280 },
                    { type: 'fast',  edge: 'right',  delay: 200, count: 4, interval: 280 },
                ]
            },
            {
                label: 'WAVE 4',
                spawns: [
                    { type: 'tank',  edge: 'any', delay: 200, count: 3,  interval: 1000 },
                    { type: 'basic', edge: 'any', delay: 200, count: 8,  interval: 280 },
                    { type: 'fast',  edge: 'any', delay: 500, count: 7,  interval: 250 },
                ]
            }
        ]
    },
    {
        id: 5,
        name: 'FINAL SECTOR',
        subtitle: 'Extinction Protocol',
        bgColor: 0x1a0a0a,
        waveCount: 5,
        waves: [
            {
                label: 'WAVE 1',
                spawns: [
                    { type: 'tank',  edge: 'any', delay: 200, count: 2,  interval: 1200 },
                    { type: 'fast',  edge: 'any', delay: 200, count: 9,  interval: 220 },
                ]
            },
            {
                label: 'WAVE 2',
                spawns: [
                    { type: 'basic', edge: 'any', delay: 200, count: 10, interval: 230 },
                    { type: 'fast',  edge: 'any', delay: 300, count: 7,  interval: 210 },
                ]
            },
            {
                label: 'WAVE 3',
                spawns: [
                    { type: 'tank',  edge: 'left',  delay: 200, count: 3, interval: 1000 },
                    { type: 'tank',  edge: 'right', delay: 200, count: 3, interval: 1000 },
                    { type: 'fast',  edge: 'top',   delay: 200, count: 8, interval: 210 },
                ]
            },
            {
                label: 'WAVE 4',
                spawns: [
                    { type: 'basic', edge: 'any', delay: 200, count: 12, interval: 200 },
                    { type: 'fast',  edge: 'any', delay: 200, count: 9,  interval: 200 },
                    { type: 'tank',  edge: 'any', delay: 600, count: 3,  interval: 900 },
                ]
            },
            {
                label: 'FINAL WAVE',
                spawns: [
                    { type: 'tank',  edge: 'top',    delay: 200,  count: 4, interval: 800 },
                    { type: 'tank',  edge: 'bottom', delay: 200,  count: 4, interval: 800 },
                    { type: 'fast',  edge: 'left',   delay: 400,  count: 10, interval: 190 },
                    { type: 'fast',  edge: 'right',  delay: 400,  count: 10, interval: 190 },
                    { type: 'basic', edge: 'any',    delay: 1200, count: 8,  interval: 250 },
                ]
            }
        ]
    }
];
