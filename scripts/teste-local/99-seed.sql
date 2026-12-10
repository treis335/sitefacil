-- SÓ PARA TESTE LOCAL: conta de teste com dois sites, compras e um pedido.
insert into auth.users (id, email) values ('00000000-0000-4000-8000-000000000001', 'teste@sitefacil.local');
update public.perfis set nome = 'Conta de Teste' where id = '00000000-0000-4000-8000-000000000001';
insert into public.sites (id, slug, tipo, nome, cidade, telefone, email, morada, horario, descricao, servicos, estilo) values
 ('00000000-0000-4000-8000-0000000000a1', 'pinturas-teste', 'pintor', 'Pinturas Teste', 'Coimbra', '912345678', 'geral@pinturas.teste', 'Rua das Flores 25', 'Seg-Sex 9h-18h', '', '{Pintura interior,Pintura exterior,Orçamento gratuito}', 'moderno'),
 ('00000000-0000-4000-8000-0000000000a2', 'salao-teste', 'cabeleireiro', 'Salão Teste', 'Setúbal', '919876543', '', '', '', '', '{Corte,Coloração,Penteados}', 'elegante');
insert into public.sites_donos (site_id, email_conta, dono_id, renova_em) values
 ('00000000-0000-4000-8000-0000000000a1', 'teste@sitefacil.local', '00000000-0000-4000-8000-000000000001', now() + interval '11 months'),
 ('00000000-0000-4000-8000-0000000000a2', 'teste@sitefacil.local', '00000000-0000-4000-8000-000000000001', now() + interval '20 days');
insert into public.compras (site_id, dono_id, email_conta, descricao, valor_cent) values
 ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-000000000001', 'teste@sitefacil.local', 'Site Pinturas Teste (1.º ano de alojamento incluído)', 9900),
 ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-000000000001', 'teste@sitefacil.local', 'Site Salão Teste (1.º ano de alojamento incluído)', 9900);
insert into public.pedidos_alteracao (site_id, autor_id, texto) values ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-000000000001', 'Trocar o horário para sábados de manhã.');
