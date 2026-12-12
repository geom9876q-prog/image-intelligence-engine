--
-- PostgreSQL database dump
--

\restrict vwwzgMmFFRfHiLa6YbcdpFbDtH8fqY3w1B5bbBgz5CF8ZlEPJuPcrfngCeTTAen

-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: image_tags; Type: TABLE; Schema: public; Owner: app_user
--

CREATE TABLE public.image_tags (
    image_id uuid NOT NULL,
    tag_id uuid NOT NULL
);


ALTER TABLE public.image_tags OWNER TO app_user;

--
-- Name: images; Type: TABLE; Schema: public; Owner: app_user
--

CREATE TABLE public.images (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    file_name character varying(255) NOT NULL,
    file_path text NOT NULL,
    subject character varying(255),
    category character varying(100),
    attributes jsonb DEFAULT '[]'::jsonb NOT NULL,
    caption text,
    confidence numeric(4,3),
    processing_status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    classification_review_status character varying(20) DEFAULT 'not_reviewed'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT images_attributes_check CHECK ((jsonb_typeof(attributes) = 'array'::text)),
    CONSTRAINT images_classification_review_status_check CHECK (((classification_review_status)::text = ANY ((ARRAY['not_reviewed'::character varying, 'needs_review'::character varying, 'approved'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT images_confidence_check CHECK (((confidence IS NULL) OR ((confidence >= (0)::numeric) AND (confidence <= (1)::numeric)))),
    CONSTRAINT images_processing_status_check CHECK (((processing_status)::text = ANY ((ARRAY['pending'::character varying, 'processing'::character varying, 'completed'::character varying, 'failed'::character varying])::text[])))
);


ALTER TABLE public.images OWNER TO app_user;

--
-- Name: posts; Type: TABLE; Schema: public; Owner: app_user
--

CREATE TABLE public.posts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title character varying(255) NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.posts OWNER TO app_user;

--
-- Name: tags; Type: TABLE; Schema: public; Owner: app_user
--

CREATE TABLE public.tags (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(100) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.tags OWNER TO app_user;

--
-- Data for Name: image_tags; Type: TABLE DATA; Schema: public; Owner: app_user
--

COPY public.image_tags (image_id, tag_id) FROM stdin;
556a92be-34f8-4426-995c-576bb3303c87	f54cb480-a4f7-4939-9d95-e92c1b56ef13
556a92be-34f8-4426-995c-576bb3303c87	34a6b80a-2a83-47e1-915b-ef3a92ea5a47
556a92be-34f8-4426-995c-576bb3303c87	c9f06fed-19e2-4e92-adb6-37e371cda8f3
\.


--
-- Data for Name: images; Type: TABLE DATA; Schema: public; Owner: app_user
--

COPY public.images (id, file_name, file_path, subject, category, attributes, caption, confidence, processing_status, classification_review_status, created_at, updated_at) FROM stdin;
556a92be-34f8-4426-995c-576bb3303c87	fox.jpg	uploads/fox.jpg	Red fox	Animal	["orange fur", "bushy tail", "forest"]	A red fox standing in a green forest.	0.950	completed	approved	2026-12-05 10:43:07.916062+00	2026-12-05 10:43:07.916062+00
\.


--
-- Data for Name: posts; Type: TABLE DATA; Schema: public; Owner: app_user
--

COPY public.posts (id, title, content, created_at, updated_at) FROM stdin;
4ba95484-e24c-4f77-9c21-b12481e3ad3b	Wildlife in Tropical Forests	Foxes and other wild animals live in forest ecosystems. They play an important role in maintaining ecological balance.	2026-12-06 16:16:19.890947+00	2026-12-06 16:16:19.890947+00
\.


--
-- Data for Name: tags; Type: TABLE DATA; Schema: public; Owner: app_user
--

COPY public.tags (id, name, created_at) FROM stdin;
f54cb480-a4f7-4939-9d95-e92c1b56ef13	animal	2026-12-06 16:10:26.158329+00
34a6b80a-2a83-47e1-915b-ef3a92ea5a47	wildlife	2026-12-06 16:10:26.158329+00
c9f06fed-19e2-4e92-adb6-37e371cda8f3	forest	2026-12-06 16:10:26.158329+00
\.


--
-- Name: image_tags image_tags_pkey; Type: CONSTRAINT; Schema: public; Owner: app_user
--

ALTER TABLE ONLY public.image_tags
    ADD CONSTRAINT image_tags_pkey PRIMARY KEY (image_id, tag_id);


--
-- Name: images images_file_path_key; Type: CONSTRAINT; Schema: public; Owner: app_user
--

ALTER TABLE ONLY public.images
    ADD CONSTRAINT images_file_path_key UNIQUE (file_path);


--
-- Name: images images_pkey; Type: CONSTRAINT; Schema: public; Owner: app_user
--

ALTER TABLE ONLY public.images
    ADD CONSTRAINT images_pkey PRIMARY KEY (id);


--
-- Name: posts posts_pkey; Type: CONSTRAINT; Schema: public; Owner: app_user
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_pkey PRIMARY KEY (id);


--
-- Name: tags tags_name_key; Type: CONSTRAINT; Schema: public; Owner: app_user
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_name_key UNIQUE (name);


--
-- Name: tags tags_pkey; Type: CONSTRAINT; Schema: public; Owner: app_user
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_pkey PRIMARY KEY (id);


--
-- Name: image_tags image_tags_image_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: app_user
--

ALTER TABLE ONLY public.image_tags
    ADD CONSTRAINT image_tags_image_id_fkey FOREIGN KEY (image_id) REFERENCES public.images(id) ON DELETE CASCADE;


--
-- Name: image_tags image_tags_tag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: app_user
--

ALTER TABLE ONLY public.image_tags
    ADD CONSTRAINT image_tags_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES public.tags(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict vwwzgMmFFRfHiLa6YbcdpFbDtH8fqY3w1B5bbBgz5CF8ZlEPJuPcrfngCeTTAen

