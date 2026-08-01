import fs from 'fs';

let content = fs.readFileSync('src/main.jsx', 'utf-8');

const onProcessRefundStr = `
            onProcessRefund={async (participant) => {
              if (!confirm('Tandai refund selesai untuk ' + participant.full_name + '? Status akan menjadi "Batal & Refunded".')) return;
              try {
                setLoading(true);
                const { error } = await supabase
                  .from('participants')
                  .update({ participant_status: 'Batal & Refunded' })
                  .eq('id', participant.id);
                if (error) throw error;
                showToast('success', 'Berhasil', 'Status refund diselesaikan');
                fetchData();
              } catch (err) {
                showToast('error', 'Gagal', err.message);
              } finally {
                setLoading(false);
              }
            }}
`;

content = content.replace(
  /            onSendInvoice={async \(participant\) => \{/,
  onProcessRefundStr + '            onSendInvoice={async (participant) => {'
);

fs.writeFileSync('src/main.jsx', content);
console.log('done');
