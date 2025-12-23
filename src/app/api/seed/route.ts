import { NextResponse } from 'next/server';
import { supabaseServer } from '../../../lib/supabaseServerClient';
import { mockPods } from '../../../data/mockPods';

export async function POST() {
  try {
    const payload = mockPods.map(p => ({
      id: p.id,
      name: p.name,
      model: p.model,
      capacity: p.capacity,
      status: p.status,
      features: p.features,
    }));

    const { error } = await supabaseServer
      .from('pods')
      .upsert(payload, { onConflict: 'id' });

    if (error) throw error;
    return NextResponse.json({ inserted: payload.length });
  } catch (err) {
    const message = (err as any)?.message ?? 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { data, error } = await supabaseServer
      .from('pods')
      .select('id');
    if (error) throw error;
    return NextResponse.json({ count: data?.length ?? 0 });
  } catch (err) {
    const message = (err as any)?.message ?? 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
