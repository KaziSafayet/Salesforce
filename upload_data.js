const fs = require('fs');
const jsforce = require('jsforce');
const csv = require('csv-parser');

async function readCSV(filePath) {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', reject);
    });
}

function chunkArray(array, size) {
    const chunked = [];
    for (let i = 0; i < array.length; i += size) {
        chunked.push(array.slice(i, i + size));
    }
    return chunked;
}

async function insertRecords(conn, sobject, records) {
    console.log(`Inserting ${records.length} ${sobject}s...`);
    const results = [];
    const chunks = chunkArray(records, 200);
    for (const chunk of chunks) {
        const chunkResults = await conn.sobject(sobject).create(chunk, { allowRecursive: true });
        results.push(...(Array.isArray(chunkResults) ? chunkResults : [chunkResults]));
    }
    return results;
}

(async () => {
    try {
        const envContent = fs.readFileSync('Env', 'utf8');
        const env = {};
        envContent.split('\n').forEach(line => {
            const parts = line.split(':');
            if (parts.length >= 2) {
                const key = parts.shift().trim();
                const val = parts.join(':').trim();
                if (!env[key]) {
                    env[key] = val;
                }
            }
        });

        const conn = new jsforce.Connection({
            oauth2 : {
                clientId : env['Consumer_Key'],
                clientSecret : env['Consumer_Secret'],
                loginUrl : 'https://login.salesforce.com'
            }
        });

        console.log('Logging into Salesforce...');
        await conn.login(env['Salesforce login'], env['Password'] + env['SecurityToken']);
        console.log('Logged in successfully!');
        const sfUserId = conn.userInfo.id;

        const idMap = {}; // Maps FakeId -> RealId

        // 1. Accounts
        const accounts = await readCSV('Account.csv');
        const accToInsert = accounts.map(a => {
            return {
                Name: a.Name,
                Industry: a.Industry,
                AnnualRevenue: a.AnnualRevenue,
                NumberOfEmployees: a.NumberOfEmployees,
                BillingCountry: a.BillingCountry,
                OwnerId: sfUserId
            };
        });
        const accResults = await insertRecords(conn, 'Account', accToInsert);
        accResults.forEach((res, i) => {
            if (res.success) idMap[accounts[i].Id] = res.id;
            else console.log('Error inserting account:', res.errors);
        });

        // 2. Contacts
        const contacts = await readCSV('Contact.csv');
        const conToInsert = contacts.map(c => {
            return {
                FirstName: c.FirstName,
                LastName: c.LastName,
                Email: c.Email,
                AccountId: idMap[c.AccountId],
                OwnerId: sfUserId
            };
        }).filter(c => c.AccountId);
        const conResults = await insertRecords(conn, 'Contact', conToInsert);
        conResults.forEach((res, i) => {
            if (res.success) idMap[contacts[i].Id] = res.id;
        });

        // 3. Campaigns
        const campaigns = await readCSV('Campaign.csv');
        const campToInsert = campaigns.map(c => {
            return {
                Name: c.Name,
                Status: c.Status,
                IsActive: c.IsActive === 'true',
                ExpectedRevenue: c.ExpectedRevenue || 0,
                BudgetedCost: c.BudgetedCost || 0
            };
        });
        const campResults = await insertRecords(conn, 'Campaign', campToInsert);
        campResults.forEach((res, i) => {
            if (res.success) idMap[campaigns[i].Id] = res.id;
        });

        // 4. Opportunities
        const opportunities = await readCSV('Opportunity.csv');
        const oppToInsert = opportunities.map(o => {
            return {
                Name: o.Name,
                AccountId: idMap[o.AccountId],
                Amount: o.Amount || 0,
                StageName: o.StageName,
                Probability: o.Probability,
                CloseDate: o.CloseDate,
                OwnerId: sfUserId,
                CampaignId: idMap[o.CampaignId] || null
            };
        }).filter(o => o.AccountId);
        const oppResults = await insertRecords(conn, 'Opportunity', oppToInsert);
        oppResults.forEach((res, i) => {
            if (res.success) idMap[opportunities[i].Id] = res.id;
        });

        // 5. Leads
        const leads = await readCSV('Lead.csv');
        const leadToInsert = leads.map(l => {
            return {
                FirstName: l.FirstName,
                LastName: l.LastName,
                Company: l.Company,
                Status: l.Status === 'Closed - Converted' ? 'Working - Contacted' : l.Status,
                OwnerId: sfUserId
            };
        });
        await insertRecords(conn, 'Lead', leadToInsert);
        
        // 6. Cases
        const cases = await readCSV('Case.csv');
        const caseToInsert = cases.map(c => {
            return {
                Subject: c.Subject,
                Status: c.Status,
                Priority: c.Priority,
                AccountId: idMap[c.AccountId],
                ContactId: idMap[c.ContactId],
                OwnerId: sfUserId
            };
        }).filter(c => c.AccountId && c.ContactId);
        await insertRecords(conn, 'Case', caseToInsert);

        // 7. Tasks
        const tasks = await readCSV('Task.csv');
        const taskToInsert = tasks.map(t => {
            return {
                Subject: t.Subject,
                Status: t.Status,
                Priority: t.Priority,
                OwnerId: sfUserId,
                WhoId: idMap[t.WhoId] || null,
                WhatId: idMap[t.WhatId] || null,
                ActivityDate: t.ActivityDate
            };
        }).filter(t => t.WhoId || t.WhatId);
        await insertRecords(conn, 'Task', taskToInsert);

        console.log("All data inserted successfully!");
    } catch (e) {
        console.error("Error:", e);
    }
})();
