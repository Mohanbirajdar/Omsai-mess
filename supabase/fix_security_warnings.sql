-- Fix Supabase Security Warnings
-- This script fixes the "Function Search Path Mutable" warnings
-- Run this in Supabase SQL Editor

-- Fix trigger_set_timestamp function - add search_path security
CREATE OR REPLACE FUNCTION public.trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = '';

-- Fix delete_menu function - add search_path security
CREATE OR REPLACE FUNCTION public.delete_menu(p_menu_id UUID) 
RETURNS void AS $$
DECLARE
    v_mess_id UUID;
    v_exists BOOLEAN;
BEGIN
    SELECT mess_id INTO v_mess_id FROM public.menus WHERE id = p_menu_id;
    IF v_mess_id IS NULL THEN
        RAISE EXCEPTION 'menu not found';
    END IF;

    SELECT EXISTS(
        SELECT 1 FROM public.messes WHERE id = v_mess_id AND admin_id = auth.uid()
    ) OR EXISTS(
        SELECT 1 FROM public.mess_admins WHERE mess_id = v_mess_id AND user_id = auth.uid() AND is_active = true
    ) INTO v_exists;

    IF NOT v_exists THEN
        RAISE EXCEPTION 'permission denied';
    END IF;

    DELETE FROM public.menus WHERE id = p_menu_id;
END;
$$ LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = '';

-- Fix delete_menu_item function - add search_path security
CREATE OR REPLACE FUNCTION public.delete_menu_item(p_item_id UUID) 
RETURNS void AS $$
DECLARE
    v_menu_id UUID;
    v_mess_id UUID;
    v_exists BOOLEAN;
BEGIN
    SELECT menu_id INTO v_menu_id FROM public.menu_items WHERE id = p_item_id;
    IF v_menu_id IS NULL THEN
        RAISE EXCEPTION 'menu item not found';
    END IF;

    SELECT mess_id INTO v_mess_id FROM public.menus WHERE id = v_menu_id;

    SELECT EXISTS(
        SELECT 1 FROM public.messes WHERE id = v_mess_id AND admin_id = auth.uid()
    ) OR EXISTS(
        SELECT 1 FROM public.mess_admins WHERE mess_id = v_mess_id AND user_id = auth.uid() AND is_active = true
    ) INTO v_exists;

    IF NOT v_exists THEN
        RAISE EXCEPTION 'permission denied';
    END IF;

    DELETE FROM public.menu_items WHERE id = p_item_id;
END;
$$ LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = '';

-- Also fix all other RPC functions for consistency
CREATE OR REPLACE FUNCTION public.create_menu(
    p_mess_id UUID,
    p_menu_date DATE,
    p_title TEXT,
    p_notes TEXT
) RETURNS public.menus AS $$
DECLARE
    v_exists BOOLEAN;
    v_row public.menus;
BEGIN
    SELECT EXISTS(
        SELECT 1 FROM public.messes WHERE id = p_mess_id AND admin_id = auth.uid()
    ) OR EXISTS(
        SELECT 1 FROM public.mess_admins WHERE mess_id = p_mess_id AND user_id = auth.uid() AND is_active = true
    ) INTO v_exists;

    IF NOT v_exists THEN
        RAISE EXCEPTION 'permission denied';
    END IF;

    INSERT INTO public.menus(mess_id, menu_date, title, notes)
    VALUES (p_mess_id, p_menu_date, p_title, p_notes)
    RETURNING * INTO v_row;

    RETURN v_row;
END;
$$ LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = '';

CREATE OR REPLACE FUNCTION public.update_menu(
    p_menu_id UUID,
    p_title TEXT,
    p_notes TEXT,
    p_is_active BOOLEAN
) RETURNS public.menus AS $$
DECLARE
    v_exists BOOLEAN;
    v_row public.menus;
    v_mess_id UUID;
BEGIN
    SELECT mess_id INTO v_mess_id FROM public.menus WHERE id = p_menu_id;
    IF v_mess_id IS NULL THEN
        RAISE EXCEPTION 'menu not found';
    END IF;

    SELECT EXISTS(
        SELECT 1 FROM public.messes WHERE id = v_mess_id AND admin_id = auth.uid()
    ) OR EXISTS(
        SELECT 1 FROM public.mess_admins WHERE mess_id = v_mess_id AND user_id = auth.uid() AND is_active = true
    ) INTO v_exists;

    IF NOT v_exists THEN
        RAISE EXCEPTION 'permission denied';
    END IF;

    UPDATE public.menus SET title = p_title, notes = p_notes, is_active = p_is_active, updated_at = NOW()
    WHERE id = p_menu_id
    RETURNING * INTO v_row;

    RETURN v_row;
END;
$$ LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = '';

CREATE OR REPLACE FUNCTION public.create_menu_item(
    p_menu_id UUID,
    p_name TEXT,
    p_description TEXT,
    p_is_veg BOOLEAN DEFAULT true,
    p_price NUMERIC DEFAULT 0,
    p_image_url TEXT DEFAULT NULL
) RETURNS public.menu_items AS $$
DECLARE
    v_mess_id UUID;
    v_exists BOOLEAN;
    v_row public.menu_items;
BEGIN
    SELECT mess_id INTO v_mess_id FROM public.menus WHERE id = p_menu_id;
    IF v_mess_id IS NULL THEN
        RAISE EXCEPTION 'menu not found';
    END IF;

    SELECT EXISTS(
        SELECT 1 FROM public.messes WHERE id = v_mess_id AND admin_id = auth.uid()
    ) OR EXISTS(
        SELECT 1 FROM public.mess_admins WHERE mess_id = v_mess_id AND user_id = auth.uid() AND is_active = true
    ) INTO v_exists;

    IF NOT v_exists THEN
        RAISE EXCEPTION 'permission denied';
    END IF;

    INSERT INTO public.menu_items(menu_id, name, description, is_veg, price, image_url)
    VALUES (p_menu_id, p_name, p_description, p_is_veg, p_price, p_image_url)
    RETURNING * INTO v_row;

    RETURN v_row;
END;
$$ LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = '';

CREATE OR REPLACE FUNCTION public.update_menu_item(
    p_item_id UUID,
    p_name TEXT,
    p_description TEXT,
    p_is_veg BOOLEAN,
    p_price NUMERIC,
    p_image_url TEXT
) RETURNS public.menu_items AS $$
DECLARE
    v_menu_id UUID;
    v_mess_id UUID;
    v_exists BOOLEAN;
    v_row public.menu_items;
BEGIN
    SELECT menu_id INTO v_menu_id FROM public.menu_items WHERE id = p_item_id;
    IF v_menu_id IS NULL THEN
        RAISE EXCEPTION 'menu item not found';
    END IF;

    SELECT mess_id INTO v_mess_id FROM public.menus WHERE id = v_menu_id;

    SELECT EXISTS(
        SELECT 1 FROM public.messes WHERE id = v_mess_id AND admin_id = auth.uid()
    ) OR EXISTS(
        SELECT 1 FROM public.mess_admins WHERE mess_id = v_mess_id AND user_id = auth.uid() AND is_active = true
    ) INTO v_exists;

    IF NOT v_exists THEN
        RAISE EXCEPTION 'permission denied';
    END IF;

    UPDATE public.menu_items SET name = p_name, description = p_description, is_veg = p_is_veg, price = p_price, image_url = p_image_url, updated_at = NOW()
    WHERE id = p_item_id
    RETURNING * INTO v_row;

    RETURN v_row;
END;
$$ LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = '';

-- Success message
DO $$ 
BEGIN 
    RAISE NOTICE 'Security fixes applied successfully! All functions now have secure search_path set.';
END $$;
